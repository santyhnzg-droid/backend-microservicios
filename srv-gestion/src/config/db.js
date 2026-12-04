const postgres=require('postgres');let client;module.exports=()=>client||(client=postgres(process.env.DATABASE_URL,{ssl:'require',max:5}));
