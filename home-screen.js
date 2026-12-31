// Logo choice and Home Screen helper. The choice lives in state.settings, so it syncs with the workout.
const LOGOS = [['original','המקורי'],['peak','פסגה'],['barbell','מוט'],['summit','עלייה'],['letter','האות P'],['kettlebell','קטלבל'],['plate','צלחת']];
const OWN_LOGO = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]{100,60000}$/;
let fullOwnLogo = null;
const ownLogo = () => OWN_LOGO.test(state.settings?.logoImage || '') ? state.settings.logoImage : null;
function currentLogo(){
  const id = state.settings?.logo || 'peak';
  if(id === 'own' && ownLogo()) return 'own';
  return LOGOS.some(([key]) => key === id) ? id : null;
}
const logoSource = id => id === 'own' ? ownLogo() : `logos/${id}.png`;
function applyLogo(){
  const id = currentLogo(), box = $('.brand-logo'), image = box.querySelector('img');
  const source = id ? logoSource(id) : 'logo-mark.png';
  if(image.getAttribute('src') !== source) image.src = source;
  box.classList.toggle('custom-logo', Boolean(id));
  // iOS reads this link when the page is added to the Home Screen.
  $('link[rel=apple-touch-icon]').href = id && id !== 'own' ? `logos/${id}-180.png` : id === 'own' ? source : 'logos/peak-180.png';
}
function renderLogos(){
  const id = currentLogo() || 'peak';
  $('#logoGrid').innerHTML = [...LOGOS, ...(ownLogo() ? [['own','שלי']] : [])].map(([key,name]) =>
    `<button type="button" data-logo="${key}" aria-pressed="${key===id}"><img src="${logoSource(key)}" alt=""><span>${name}</span></button>`).join('');
  $('#logoPreview').src = id === 'own' && fullOwnLogo ? fullOwnLogo : logoSource(id);
}
$('#homeScreenButton').addEventListener('click', () => { $('#homeStatus').textContent=''; renderLogos(); openPeaksetDialog($('#homeScreenDialog')); });
$('#logoGrid').addEventListener('click', event => {
  const button = event.target.closest('[data-logo]'); if(!button) return;
  state.settings = {...state.settings, logo:button.dataset.logo};
  save(); applyLogo(); renderLogos();
  $('#homeStatus').textContent = 'הלוגו נבחר.';
  $(`#logoGrid [data-logo="${button.dataset.logo}"]`)?.focus({preventScroll:true});
});
function squareImage(image, size, quality){
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
  const side = Math.min(image.naturalWidth, image.naturalHeight), context = canvas.getContext('2d');
  context.fillStyle = '#050d18'; context.fillRect(0,0,size,size);
  context.drawImage(image,(image.naturalWidth-side)/2,(image.naturalHeight-side)/2,side,side,0,0,size,size);
  return canvas.toDataURL('image/jpeg', quality);
}
$('#ownLogoInput').addEventListener('change', async event => {
  const file = event.target.files[0]; event.target.value=''; if(!file) return;
  const url = URL.createObjectURL(file);
  try {
    const image = new Image(); image.src = url; await image.decode();
    const small = squareImage(image,192,.8);
    if(!OWN_LOGO.test(small)) throw 0;
    fullOwnLogo = squareImage(image,1024,.92);
    state.settings = {...state.settings, logo:'own', logoImage:small};
    save(); applyLogo(); renderLogos(); $('#homeStatus').textContent = 'התמונה שלך נבחרה כלוגו.';
  } catch { $('#homeStatus').textContent = 'לא הצלחתי לפתוח את התמונה. נסה תמונת JPG או PNG.'; }
  finally { URL.revokeObjectURL(url); }
});
applyLogo();
