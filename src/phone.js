export const posts=[
 ['@firenze.luci','Firenze sotto le luci','Una notte da ricordare.','ponte'],
 ['@insieme.ora','Una cena per tutti','Una raccolta per chi trascorre il Natale da solo.','tavola'],
 ['@casa.di.sara','Tutti a tavola','Ti aspettiamo, Lapo. ❤️','tavola'],
 ['@street.firenze','Una sera sul Lungarno','Guarda cosa succede in centro.','ponte']
];
export function phoneMarkup(game,view){
 const [handle,title,caption,image]=posts[game.index%posts.length];
 return `<div class="overlay phone-overlay"><section class="phone" role="dialog" aria-modal="true" aria-label="Telefono di Lapo">
 <header><strong>VISTA</strong><span>23:47</span><button class="closephone" data-act="closePhone" aria-label="Chiudi telefono">✕</button></header>
 <nav class="phone-tabs"><button data-act="feedTab" aria-pressed="${view==='feed'}">Feed</button><button data-act="chatTab" aria-pressed="${view==='chat'}">Chat · Sara</button></nav>
 ${view==='feed'?`<article class="phone-post" style="background-image:url('/assets/feed/${image}.jpg')"><div class="posttext"><small>${handle}</small><h2>${title}</h2><p>${caption}</p></div></article>
 <footer><button data-act="like" aria-label="Mi piace" aria-pressed="${game.likes.includes(game.index)}">${game.likes.includes(game.index)?'♥':'♡'} Mi piace</button><button data-act="scroll">Scorri ↑</button></footer>`:
 `<article class="phone-chat"><small>SARA · CHAT</small><p>Ti aspettiamo. Sei ancora a casa?</p><p>Il posto vicino a me è libero ❤️</p>${game.flags.includes('answered')?'<p class="sent">Arrivo, ti leggo.</p>':''}</article><footer><button data-act="reply">Rispondi a Sara</button></footer>`}
 </section></div>`;
}
