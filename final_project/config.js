// Los secretos se leen del entorno. Los valores por defecto son solo para desarrollo local.
const enProduccion = process.env.NODE_ENV === 'production';

function secreto(nombre, porDefecto) {
    const valor = process.env[nombre];
    if (valor) return valor;
    if (enProduccion) {
        throw new Error(`Falta la variable de entorno ${nombre}`);
    }
    return porDefecto;
}

module.exports = {
    JWT_SECRET: secreto('JWT_SECRET', 'secreto-solo-desarrollo-jwt'),
    SESSION_SECRET: secreto('SESSION_SECRET', 'secreto-solo-desarrollo-sesion'),
};
