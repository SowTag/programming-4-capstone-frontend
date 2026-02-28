const adjectives = ['frosty','sunny','alpine','verdant','misty','stormy','lunar','tidal','wild','mossy','chill','epic','retro','neon','cosmic','velvet','gloomy','snazzy','dapper','funky','hidden','silent','rogue','primal','infinite','kinetic','random','lucid','nomad','vague','azure','crimson','amber','indigo','slate','onyx','golden','silver','violet','teal','swift','jumping','drifting','flying','rising','fallen','hidden','wandering','bold','steady','digital','binary','virtual','wired','static','plasma','neural','cobalt','vector','logic','mystic','arcane','ancient','cursed','fabled','noble','grim','radiant','hollow','elder','grumpy','jolly','fierce','clever','quirky','humble','mellow','sassy','brave','calm','smooth','gritty','rusty','silky','sharp','crispy','fuzzy','polished','rough','glassy','super','mega','ultra','prime','neo','final','first','alpha','omega','basic']

const subjects = ['panda','raptor','otter','falcon','badger','lynx','fox','shark','beetle','raven','nebula','comet','pulsar','orbit','quasar','meteor','nova','planet','star','void','willow','canyon','river','thorn','grove','ember','peak','fern','storm','meadow','anchor','blade','compass','lens','gear','key','mirror','shield','crown','lantern','knight','wizard','scout','pilot','ghost','ranger','monk','bard','titan','hero','proton','pixel','circuit','laser','engine','cipher','bot','drone','signal','radar','mochi','coffee','pepper','honey','mango','toast','cookie','basil','olive','chai','tundra','island','summit','valley','oasis','reef','ridge','coast','harbor','dune','dragon','griffin','phoenix','hydra','sprite','kraken','gorgon','golem','faun','pixie','echo','zenith','paradox','flux','rhythm','vector','glitch','theory','pulse','spark']

const randomPick = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];

export function randomUsername() {
    const number = Math.floor(Math.random() * 9000) + 1000;

    return `${randomPick(adjectives)}.${randomPick(subjects)}-${number}`
}
