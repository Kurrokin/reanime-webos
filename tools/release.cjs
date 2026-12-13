// Run after packaging, before committing the release. Does not publish or push.
const {readFileSync,writeFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const path=require('node:path');
const {id,version,title,type}=require('../app/appinfo.json');
const file=id+'_'+version+'_all.ipk';
const bytes=readFileSync(process.argv[2]||file);
const sourceUrl='https://github.com/Kurrokin/reanime-webos';
const raw='https://raw.githubusercontent.com/Kurrokin/reanime-webos/main/';
const iconUri=raw+'app/largeIcon.png';
const manifest={
 id,version,type,title,appDescription:'Unofficial TV client for ReAnime with six home layouts, three episode views, local watchlists and episode updates.',
 iconUri,sourceUrl,rootRequired:false,ipkUrl:sourceUrl+'/releases/download/v'+version+'/'+file,
 ipkHash:{sha256:createHash('sha256').update(bytes).digest('hex')},ipkSize:bytes.length
};
const repository={
 paging:{page:1,count:1,maxPage:1,itemsTotal:1,prevUrl:null,nextUrl:null},
 packages:[{id,title,iconUri,manifestUrl:raw+'release.json',manifest,pool:'main',category:'video',shortDescription:manifest.appDescription}]
};
for(const [name,data] of Object.entries({release:manifest,repository})){
 writeFileSync(path.join(__dirname,'..',name+'.json'),JSON.stringify(data,null,2)+'\n');
}
