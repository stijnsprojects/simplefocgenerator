// Simple dark mode store — persists to localStorage

let isDark = $state(false);

// Init from localStorage on first access
function init() {
	if (typeof localStorage !== 'undefined') {
		const stored = localStorage.getItem('theme');
		if (stored === 'dark') {
			isDark = true;
		}
	}
	apply();
}

function apply() {
	if (typeof document !== 'undefined') {
		document.documentElement.classList.toggle('dark', isDark);
	}
}

export function getTheme() {
	return isDark;
}

export function toggleTheme() {
	isDark = !isDark;
	if (typeof localStorage !== 'undefined') {
		localStorage.setItem('theme', isDark ? 'dark' : 'light');
	}
	apply();
}

// Initialize immediately
init();
