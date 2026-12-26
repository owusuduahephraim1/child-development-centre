// Native disclosures remain keyboard accessible and need no ARIA menu roles.
const navigation = document.querySelector('.site-header nav');
if (navigation) {
  const groups = [...navigation.querySelectorAll('details')];
  function closeOthers(except) {
    groups.forEach(group => { if (group !== except) group.open = false; });
  }
  for (const group of groups) {
    group.addEventListener('toggle', () => { if (group.open) closeOthers(group); });
  }
  navigation.addEventListener('click', event => { if (event.target.closest('a')) closeOthers(); });
  for (const type of ['pointerdown', 'focusin']) {
    document.addEventListener(type, event => closeOthers(event.target.closest('details')));
  }
  document.addEventListener('keydown', event => {
    const open = groups.find(group => group.open);
    if (event.key === 'Escape' && open) {
      event.stopImmediatePropagation();
      closeOthers();
      open.querySelector('summary').focus();
    }
  }, true);
}
