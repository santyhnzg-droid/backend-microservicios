module.exports=(err,req,res,next)=>{ console.error(err); res.status(err.status||500).json({error:err.publicMessage||'Error interno',detalles:err.detalles||[]}); };
