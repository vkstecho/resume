import {editorLocation,supportedOrigin} from '../resume/js/standalone-navigation.mjs';

const current=new URL(location.href);
if(supportedOrigin(current))location.replace(editorLocation(current.href));
