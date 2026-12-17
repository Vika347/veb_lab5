// Серверные запросы студентов и кеширование на 30 секунд
import { javaApi } from './javaApi.js';
import { buildStudentsRequest, cleanParams } from './studentQuery.js';

const cache = new Map();
let version = 0;

// Получение списка студентов с кешированием
export async function getStudents(filters, locals, signal) {
    const params = cleanParams(filters);

    // Формируем уникальный ключ кеша для пользователя и параметров
    const key = JSON.stringify([
        locals.user.username,
        Object.entries(params).sort()
    ]);

    const saved = cache.get(key);

    // Cache Hit: возвращаем данные из кеша
    if (saved && saved.expires > Date.now()) {
        return saved.data;
    }

    // Запоминаем текущую версию кеша
    const currentVersion = version;

    // Cache Miss: запрашиваем данные у Java-backend
    const { path, options } = buildStudentsRequest(params);

    const data = await javaApi(
        path,
        { ...options, signal },
        locals.accessToken
    );

    // Не записываем устаревшие данные после очистки кеша
    if (currentVersion === version) {
        if (cache.size >= 200) {
            cache.clear();
        }

        cache.set(key, {
            data,
            expires: Date.now() + 30000
        });
    }

    return data;
}

// Получение страницы студентов с проверкой следующей страницы
export async function getStudentPage(filters, locals, signal) {
    const page = Number(filters.page ?? 1);
    const size = Number(filters.size ?? 10);

    const students = await getStudents(
        { ...filters, page, size },
        locals,
        signal
    );

    let hasNext = false;

    // Если текущая страница заполнена, проверяем следующую
    if (
        students.length === size &&
        page < Math.floor(2147483647 / size)
    ) {
        const nextStudents = await getStudents(
            { ...filters, page: page + 1, size },
            locals,
            signal
        );

        hasNext = nextStudents.length > 0;
    }

    return { students, hasNext };
}

// Инвалидация кеша после изменения данных
export function clearCache() {
    version++;
    cache.clear();
}

// Получение студента по ID
export function getStudentById(id, locals) {
    return javaApi(
        '/students/' + encodeURIComponent(id),
        {},
        locals.accessToken
    );
}

// Удаление студента через Java-backend
export async function deleteStudent(id, locals) {
    await javaApi(
        '/students/' + encodeURIComponent(id),
        { method: 'DELETE' },
        locals.accessToken
    );

    // После успешного удаления очищаем кеш
    clearCache();
}