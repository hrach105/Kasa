(()=>{
  const origin=new URL(document.currentScript.src).origin;
  for(const slot of document.querySelectorAll('[data-kasa]:empty')){
    const button=document.createElement('button');
    button.type='button';
    button.textContent='Կուտակել ImDram-ով　↗';
    button.style.cssText='background:#212339;color:white;border:0;border-radius:13px;padding:14px;font:bold 15px Arial;cursor:pointer;width:100%';
    button.onclick=()=>{
      const modal=document.createElement('dialog');
      modal.style.cssText='padding:0;border:none;border-radius:22px;width:min(420px,94vw);background:white';
      const frame=document.createElement('iframe');
      frame.title='ImDram';
      frame.style.cssText='display:block;width:100%;height:min(510px,85vh);border:none';
      frame.src=origin+'/plan.html?widget=1&sku='+encodeURIComponent(slot.dataset.kasa);
      modal.append(frame);
      document.body.append(modal);
      function close(e){
        if(e.origin===origin&&e.source===frame.contentWindow&&e.data==='kasa-close')modal.close();
      }
      window.addEventListener('message',close);
      modal.onclose=()=>{window.removeEventListener('message',close);modal.remove()};
      modal.showModal();
    };
    button.style.borderLeft='4px solid #ffca42';slot.append(button);
  }
})();
