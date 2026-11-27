export function notFound(req, res) {
  res.status(404).json({ message: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
}

// Tratamento global de erros (Express 5 encaminha erros de handlers async automaticamente)
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ message: status === 500 ? 'Erro interno do servidor' : err.message });
}
