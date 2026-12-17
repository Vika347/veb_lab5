<!-- Досье студента -->
<script>
    import { onMount } from 'svelte';
    import { goto as navigate } from '$app/navigation';
    import { navigating } from '$app/stores';
    import { enhance } from '$app/forms';

    import { startPolling } from '$lib/rxjs/pagePolling.js';
    import LoadingSpinner from '$lib/components/LoadingSpinner.svelte';

    export let data;
    export let form;

    // Реактивные данные студента
    $: student = data.student;
    $: studentId = student?.id;
    $: isAdmin = data.user?.role === 'ADMIN';

    let deleting = false;

    // Обработка формы удаления
    function removeStudent({ cancel }) {
        if (!isAdmin || deleting) {
            cancel();
            return;
        }

        const confirmed = confirm(
            `Удалить студента ${student.fullName}?`
        );

        if (!confirmed) {
            cancel();
            return;
        }

        deleting = true;

        return async ({ update }) => {
            try {
                await update();
            } finally {
                deleting = false;
            }
        };
    }

    // Фоновое обновление досье каждые 5 секунд
    onMount(() => {
        return startPolling(
            'app:student',
            () => !deleting && !$navigating
        );
    });
</script>

<!-- Заголовок страницы -->
<div class="view__header">
    <h1>📄 Досье студента</h1>

    <button
        type="button"
        class="btn btn--secondary"
        disabled={deleting}
        on:click={() => navigate('/students')}
    >
        ← Назад к списку
    </button>
</div>

<!-- Состояние удаления -->
{#if deleting}
    <LoadingSpinner message="Удаление студента..." />
{/if}

<!-- Ошибки сервера -->
{#if form?.message && !deleting}
    <div class="error-message" role="alert">
        {form.message}
    </div>
{/if}

<!-- Данные студента -->
{#if student}
    <div class="profile-card">
        <p>
            <span class="label">ФИО:</span>
            <span class="value">{student.fullName}</span>
        </p>

        <p>
            <span class="label">Группа:</span>
            <span class="value">{student.group}</span>
        </p>

        <p>
            <span class="label">ИСУ ID:</span>
            <span class="value">{student.isuId}</span>
        </p>

        <p>
            <span class="label">Общежитие:</span>
            <span class="value">{student.dormNumber}</span>
        </p>

        <p>
            <span class="label">Комната:</span>
            <span class="value">{student.roomNumber}</span>
        </p>

        <p>
            <span class="label">Дата заселения:</span>
            <span class="value">{student.settlementDate}</span>
        </p>

        <p>
            <span class="label">Иностранец:</span>
            <span class="value">
                {student.isForeigner ? 'Да' : 'Нет'}
            </span>
        </p>

        <p>
            <span class="label">Заметки:</span>
            <span class="value">
                {student.notes || 'Нет заметок'}
            </span>
        </p>
    </div>

    <!-- Действия администратора -->
    {#if isAdmin}
        <div class="form-actions">
            <button
                type="button"
                class="btn btn--primary"
                disabled={deleting}
                on:click={() => navigate(`/students/${studentId}/edit`)}
            >
                ✏️ Изменить
            </button>

            <form
                method="POST"
                action="?/delete"
                use:enhance={removeStudent}
            >
                <button
                    type="submit"
                    class="btn btn--danger"
                    disabled={deleting}
                >
                    {deleting ? 'Удаление...' : 'Удалить'}
                </button>
            </form>
        </div>
    {/if}
{/if}