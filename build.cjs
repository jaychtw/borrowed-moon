// Produces an offline edition from the same sources. Requires only Node.
const fs=require('node:fs'),path=require('node:path')
const load=file=>fs.readFileSync(path.join(__dirname,file))
const page=load('index.html').toString()
  .replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>\n'+load(src)+'\n</script>')
  .replace(/'([a-z]+\.webp)'/g,(_,file)=>"'data:image/webp;base64,"+load(file).toString('base64')+"'")
fs.writeFileSync(process.argv[2]||'Borrowed-Moon.html',page)
