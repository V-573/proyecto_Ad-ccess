/**
 * Error de negocio tipado.
 * Permite transportar un código estable, un status HTTP y un mensaje.
 */
export class AppError extends Error {
    constructor(code, status, message) {
        super(message || code);
        this.name = 'AppError';
        this.code = code;
        this.status = status;
    }
}
