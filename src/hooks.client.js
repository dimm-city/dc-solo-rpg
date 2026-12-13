// A deploy replaces the build's chunks, so a page opened before it can fail to load the next
// screen's code (Vite fires vite:preloadError). Reload once to pick up the new build. The flag
// stops a loop if the new build fails too; it clears after a quiet minute, so a later deploy in
// the same visit is covered as well.
const RELOADED = 'dc-solo-rpg:preload-reload';

window.addEventListener('vite:preloadError', (event) => {
	if (sessionStorage.getItem(RELOADED)) return;
	sessionStorage.setItem(RELOADED, '1');
	event.preventDefault();
	window.location.reload();
});

setTimeout(() => sessionStorage.removeItem(RELOADED), 60_000);
