// Данные текущего пользователя
export function load({ locals }) {
    return {
        user: locals.user || null
    };
}