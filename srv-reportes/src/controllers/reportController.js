const client = require('../services/gestionClient');
const Generator = require('../services/GeneradorReporte');

exports.people = async (req, res, next) => {
  try {
    const people = await client.getPeople(req.headers.authorization);
    const pdf = await new Generator().generarReporte(people, req.usuario.correo);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="reporte_personas_${new Date().toISOString().slice(0, 10)}.pdf"`
    });
    return res.send(pdf);
  } catch (error) { return next(error); }
};
