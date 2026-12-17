<!-- список студентов -->
<script>
    import { Subject, debounceTime } from 'rxjs';
    import { onMount } from 'svelte';
    import { goto, invalidate } from '$app/navigation';
    import { navigating } from '$app/stores';

    import StudentTable from '$lib/components/StudentTable.svelte';
    import StudentFilters from '$lib/components/StudentFilters.svelte';
    import Pagination from '$lib/components/Pagination.svelte';
    import LoadingSpinner from '$lib/components/LoadingSpinner.svelte';

    import { applyAction } from '$app/forms';

    export let data;

    // Реактивные данные страницы
    $: isAdmin = data.user?.role === 'ADMIN';
    $: students = data.students;
    $: hasNext = data.hasNext;

    // Состояние загрузки из SvelteKit
    $: loading = $navigating?.to?.url.pathname === '/students';

    let deleting = false;
    let error = '';

    // Синхронизация параметров с серверными данными
    $: page = data.params.page;
    $: size = data.params.size;

    $: filters = {
        search: data.params.search,
        group: data.params.group,
        dormNumber: data.params.dormNumber,

        id: data.params.id,
        isuId: data.params.isuId,
        roomNumber: data.params.roomNumber,
        settlementDate: data.params.settlementDate,
        isForeigner: data.params.isForeigner,
        notes: data.params.notes,

        sortBy: data.params.sortBy,
        sortOrder: data.params.sortOrder
    };

    // RxJS используется для задержки поиска
    const searchSubject = new Subject();

    // Формируем URL из текущих параметров
    function getStudentsUrl() {
        const params = new URLSearchParams();

        for (const [key, value] of Object.entries({
            ...filters,
            page,
            size
        })) {
            if (value !== '' && value != null) {
                params.set(key, String(value));
            }
        }

        return `/students?${params.toString()}`;
    }

    // Загрузка данных через навигацию SvelteKit
    async function loadStudents() {
        error = '';

        try {
            await goto(getStudentsUrl(), {
                noScroll: true,
                keepFocus: true
            });
        } catch (err) {
            error = err.message || 'Не удалось загрузить студентов';
        }
    }

    // Изменение фильтров
    function changeFilters(newFilters) {
        filters = newFilters;
        page = 1;

        searchSubject.next();
    }

    // Сброс фильтров
    function resetFilters() {
        filters = {
            search: '',
            group: '',
            dormNumber: '',
            sortBy: 'id',
            sortOrder: 'asc'
        };

        page = 1;
        loadStudents();
    }

    // Переход на другую страницу
    function changePage(newPage) {
        page = newPage;
        loadStudents();
    }

    // Изменение количества записей
    function changeSize(newSize) {
        size = newSize;
        page = 1;
        loadStudents();
    }

    // Просмотр студента
    function viewStudent(id) {
        goto(`/students/${id}`);
    }

    // Редактирование студента
    function editStudent(id) {
        if (isAdmin) {
            goto(`/students/${id}/edit`);
        }
    }

    // Добавление студента
    function addStudent() {
        if (isAdmin) {
            goto('/students/new');
        }
    }

    function removeStudent({ cancel }) {
        if (!isAdmin || deleting) {
            cancel();
            return;
        }

        deleting = true;
        error = '';

        return async ({ result }) => {
            try {
                if (result.type === 'success') {

                    // Если удалили последнего студента на странице,
                    // переходим на предыдущую страницу
                    if (students.length === 1 && page > 1) {
                        page--;
                        await loadStudents();
                    } else {
                        await invalidate('app:students');
                    }

                } else if (result.type === 'failure') {
                    error = result.data?.message ||
                        'Не удалось удалить студента';

                } else {
                    await applyAction(result);
                }

            } catch (err) {
                error = err.message ||
                    'Не удалось обработать результат удаления';

            } finally {
                deleting = false;
            }
        };
    }

    // Подключаем RxJS
    onMount(() => {
        const subscription = searchSubject.pipe(
            debounceTime(400)
        ).subscribe(() => {
            loadStudents();
        });

        return () => {
            subscription.unsubscribe();
            searchSubject.complete();
        };
    });
</script>

<!-- Заголовок страницы -->
<div class="view__header">
    <h1>📋 Список студентов</h1>

    {#if isAdmin}
        <button
            type="button"
            class="btn btn--primary"
            on:click={addStudent}
        >
            ➕ Добавить студента
        </button>
    {/if}
</div>

<!-- Фильтры и поиск -->
<StudentFilters
    {filters}
    onChange={changeFilters}
    onReset={resetFilters}
/>

<!-- Ошибки сервера -->
{#if error}
    <div class="error-message" role="alert">
        {error}
    </div>
{/if}

<!-- Загрузка -->
{#if loading || deleting}
    <LoadingSpinner
        message={deleting ? 'Удаление студента...' : 'Загрузка студентов...'}
    />
{/if}

<!-- Результаты -->
{#if !loading}
    {#if students.length > 0}
        <div class="filters__summary">
            Показано студентов: {students.length}
        </div>

        <StudentTable
            {students}
            {isAdmin}
            {deleting}
            onView={viewStudent}
            onEdit={editStudent}
            onDelete={removeStudent}
        />

    {:else if !error}
        <div class="empty-state">
            <p>😺 Студенты не найдены</p>
        </div>
    {/if}

    <!-- Пагинация -->
    {#if !error}
        <Pagination
            {page}
            {size}
            count={students.length}
            {hasNext}
            loading={loading || deleting}
            onPageChange={changePage}
            onSizeChange={changeSize}
        />
    {/if}
{/if}
