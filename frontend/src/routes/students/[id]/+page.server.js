// Серверная загрузка и удаление студента
import { error, fail, redirect } from '@sveltejs/kit';
import {
    getStudentById,
    deleteStudent
} from '$lib/server/studentsApi.js';

// Загрузка досье студента
export async function load({ params, locals, depends }) {
    depends('app:student');

    try {
        return {
            student: await getStudentById(params.id, locals)
        };
    } catch (err) {
        error(err.status || 503, err.message);
    }
}

// Серверные действия
export const actions = {
    delete: async ({ params, locals, request, url }) => {

        // Проверка источника запроса
        if (request.headers.get('origin') !== url.origin) {
            return fail(403, {
                message: 'Недопустимый источник запроса'
            });
        }

        // Проверка авторизации
        if (!locals.user) {
            return fail(401, {
                message: 'Необходима авторизация'
            });
        }

        // Проверка прав администратора
        if (locals.user.role !== 'ADMIN') {
            return fail(403, {
                message: 'Недостаточно прав'
            });
        }

        // Получение ID из динамического маршрута
        const id = Number(params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return fail(400, {
                message: 'Некорректный ID студента'
            });
        }

        try {
            await deleteStudent(id, locals);
        } catch (err) {
            return fail(err.status || 503, {
                message: err.message || 'Не удалось удалить студента'
            });
        }

        // После удаления возвращаемся к списку
        redirect(303, '/students');
    }
};