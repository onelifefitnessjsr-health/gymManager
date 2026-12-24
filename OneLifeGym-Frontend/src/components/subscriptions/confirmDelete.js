// Mount inside the staff layout so this native dialog inherits the page theme.
export function confirmDeleteSubscription(planName) {
  return new Promise((resolve) => {
    const overlay = document.createElement('dialog');
    overlay.setAttribute('aria-label', 'Delete subscription');
    overlay.className = 'fixed inset-0 m-0 max-w-none max-h-none w-screen h-dvh z-[1100] open:flex items-center justify-center bg-black/50 p-4';
    overlay.innerHTML = `
      <div class="modal-panel bg-(--panel) border border-(--edge) rounded-2xl shadow-xl p-5 w-full max-w-sm">
        <h3 class="text-base font-bold text-gray-900 mb-2">Delete Subscription</h3>
        <p class="text-sm text-gray-500 mb-5">Delete the <strong id="plan-name"></strong> subscription and its linked payment? This cannot be undone.</p>
        <div class="flex gap-2">
          <button id="c" class="flex-1 py-2 text-sm font-semibold staff-secondary">Cancel</button>
          <button id="d" class="flex-1 py-2 text-sm font-semibold staff-danger">Delete</button>
        </div>
      </div>`;
    document.querySelector('.staff-shell').appendChild(overlay);
    overlay.showModal();
    overlay.oncancel = () => { overlay.remove(); resolve(false); };
    overlay.querySelector('#plan-name').textContent = planName || 'selected';
    const cleanup = () => overlay.remove();
    overlay.querySelector('#c').onclick = () => { cleanup(); resolve(false); };
    overlay.querySelector('#d').onclick = () => { cleanup(); resolve(true); };
    overlay.onclick = (e) => { if (e.target === overlay) { cleanup(); resolve(false); } };
  });
}
