<!-- Общий layout: навигация и переключение темы -->
<script>
    import '../styles/style.css';
    import { onMount } from 'svelte';
    import { enhance } from '$app/forms';
    import { navigating } from '$app/stores';

    export let data;

    let dark = false;

    // Синхронизация выхода между вкладками
    function handleStorage(event) {
        if (event.key === 'session:logout' && event.newValue) {
            window.location.replace('/login');
        }
    }

    onMount(() => {
        dark = localStorage.getItem('theme') === 'dark';

        document.body.classList.toggle('dark', dark);

        window.addEventListener('storage', handleStorage);

        return () => {
            window.removeEventListener('storage', handleStorage);
        };
    });

    // Переключение темы
    function changeTheme() {
        dark = !dark;

        document.body.classList.toggle('dark', dark);
        localStorage.setItem('theme', dark ? 'dark' : 'light');
    }

    // Обработка результата выхода из аккаунта
    function handleLogout() {
        return async ({ result, update }) => {
            try {
                if (result.type === 'redirect') {
                    localStorage.setItem(
                        'session:logout',
                        String(Date.now())
                    );
                }
            } finally {
                await update();
            }
        };
    }
</script>

<nav class="navbar">
    <span class="navbar__brand">
        🎓 Управление студентами
    </span>

    <div class="navbar__menu">
        {#if data.user}
            <a class="navbar__link" href="/students">
                Студенты
            </a>

            <a class="navbar__link" href="/profile">
                Профиль
            </a>

            <form
                method="POST"
                action="/logout"
                use:enhance={handleLogout}
            >
                <button class="btn" type="submit">
                    Выйти
                </button>
            </form>
        {:else}
            <a class="navbar__link" href="/login">
                Вход
            </a>

            <a class="navbar__link" href="/register">
                Регистрация
            </a>
        {/if}

        <button class="btn" on:click={changeTheme}>
            {dark ? '☀️' : '🌙'}
        </button>
    </div>
</nav>

<!-- Состояние загрузки при навигации -->
{#if $navigating}
    <div class="nav-loading" role="status">
        Загрузка...
    </div>
{/if}

<main class="container">
    <slot />
</main>