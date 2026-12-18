import { analyze } from './beat.js'
onmessage = ({ data }) => postMessage(analyze(data))
