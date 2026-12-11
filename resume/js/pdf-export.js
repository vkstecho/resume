const mmPerPixel=25.4/96;
const margin=12;
const pageWidth=210-2*margin;
const pageHeight=297-2*margin;
const assets=new URL('../vendor/',import.meta.url);
let dependencies;

function loadScript(file,read){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=new URL(file,assets).href;
    script.onload=()=>{
      const library=read();
      if(library)resolve(library);
      else reject(new Error('PDF library unavailable'));
    };
    script.onerror=()=>{
      script.remove();
      reject(new Error('PDF library could not be loaded'));
    };
    document.head.append(script);
  });
}

function loadDependencies(){
  if(!dependencies){
    dependencies=Promise.all([
      window.html2canvas || loadScript('html2canvas-1.4.1.min.js',()=>window.html2canvas),
      window.jspdf?.jsPDF || loadScript('jspdf-4.2.1.min.js',()=>window.jspdf?.jsPDF),
      fetch(new URL('NotoSansDevanagari-Variable.ttf',assets)).then(response=>{
        if(!response.ok)throw new Error('PDF font unavailable');
        return response.blob();
      }).then(blob=>new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result.split(',')[1]);
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(blob);
      }))
    ]).catch(error=>{dependencies=null;throw error;});
  }
  return dependencies;
}

function measureLines(paper){
  const box=paper.getBoundingClientRect();
  const walker=document.createTreeWalker(paper,NodeFilter.SHOW_TEXT);
  const range=document.createRange();
  const lines=[];
  for(let node=walker.nextNode();node;node=walker.nextNode()){
    if(!node.data.trim())continue;
    range.selectNodeContents(node);
    const rects=Array.from(range.getClientRects());
    if(!rects.length)continue;
    const size=Number.parseFloat(getComputedStyle(node.parentElement).fontSize);
    let offset=0;
    for(const [index,rect] of rects.entries()){
      let end=node.length;
      if(index<rects.length-1){
        let low=offset+1,high=node.length;
        while(low<high){
          const middle=Math.ceil((low+high)/2);
          range.setStart(node,offset);
          range.setEnd(node,middle);
          if(range.getClientRects().length<=1) low=middle;
          else high=middle-1;
        }
        end=low;
        if(/[\uD800-\uDBFF]/.test(node.data.charAt(end-1))) end++;
      }
      const copy=node.data.slice(offset,end).trim();
      // Font overhang can put the first visible line fractionally above the paper.
      if(copy)lines.push({copy,size,x:rect.left-box.left,top:Math.max(0,rect.top-box.top),bottom:rect.bottom-box.top});
      offset=end;
    }
  }
  return lines;
}

function pageRanges(paper,lines){
  const available=Math.floor(pageHeight/mmPerPixel);
  const height=Math.ceil(paper.getBoundingClientRect().height);
  const ranges=[];
  const base=paper.getBoundingClientRect().top;
  const blocks=[...lines,...Array.from(paper.querySelectorAll('.photo-wrap,.section-title,.item-header'),node=>{
    const rect=node.getBoundingClientRect();
    const firstLine=node.matches('.section-title')&&lines.find(line=>line.top>=rect.bottom-base&&line.top<rect.bottom-base+32);
    return {top:rect.top-base,bottom:firstLine?firstLine.bottom:rect.bottom-base};
  })];
  for(let start=0;start<height;){
    const end=Math.min(start+available,height);
    let safe=end;
    if(end<height){
      while(true){
        const next=blocks.reduce((earliest,block)=>block.top>start&&block.top<safe&&block.bottom>safe?
          Math.min(earliest,Math.max(start+1,Math.floor(block.top))):earliest,safe);
        if(next===safe)break;
        safe=next;
      }
    }
    ranges.push([start,safe]);
    start=safe;
  }
  return ranges;
}

export async function makeResumePdf(paper,isCurrent){
  const [capture,PDF,font]=await loadDependencies();
  if(!isCurrent())return null;
  paper.removeAttribute('id');
  paper.classList.remove('print-flow');
  paper.classList.add('resume-pdf-paper');
  const stage=document.createElement('div');
  stage.className='resume-pdf-stage';
  stage.setAttribute('aria-hidden','true');
  stage.append(paper);
  document.body.append(stage);
  try{
    const photographs=Array.from(paper.querySelectorAll('.photo-wrap img'));
    await Promise.all([document.fonts.ready,...photographs.map(image=>image.decode().catch(()=>{
      image.closest('.photo-wrap')?.remove();
      paper.classList.remove('with-photo');
    }))]);
    if(!isCurrent())return null;
    const lines=measureLines(paper);
    const pages=pageRanges(paper,lines);
    const width=paper.getBoundingClientRect().width;
    const doc=new PDF({orientation:'portrait',unit:'mm',format:'a4',compress:true,putOnlyUsedFonts:true});
    doc.setProperties({title:'Mentor Resume'});
    doc.addFileToVFS('ResumeText.ttf',font);
    doc.addFont('ResumeText.ttf','ResumeText','normal');
    doc.setFont('ResumeText','normal');
    for(const [index,[top,bottom]] of pages.entries()){
      if(!isCurrent())return null;
      if(index)doc.addPage();
      const canvas=await capture(paper,{x:0,y:top,width,height:bottom-top,scale:1.6,
        windowWidth:window.innerWidth,windowHeight:window.innerHeight,
        scrollX:0,scrollY:0,backgroundColor:'#fff',logging:false});
      doc.addImage(canvas.toDataURL('image/jpeg',.96),'JPEG',margin,margin,pageWidth,(bottom-top)*mmPerPixel);
      canvas.width=canvas.height=0;
      for(const line of lines){
        if(line.top<top || line.top>=bottom)continue;
        doc.setFontSize(Math.max(5,line.size*.75));
        doc.text(line.copy,margin+line.x*mmPerPixel,margin+(line.bottom-top-2)*mmPerPixel,{renderingMode:'invisible'});
      }
    }
    return isCurrent()?doc.output('blob'):null;
  } finally {
    stage.remove();
  }
}
