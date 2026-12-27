# Arquivo

`escolaplay-antigo/` é o EscolaPlay até dezembro de 2026, tal como estava. Usa os dados deste aparelho
(`localStorage['escolaplay_v2']`) e só deixou de registar o service worker.

Já não está no site, para poupar espaço. Para o voltar a abrir em `/escolaplay/arquivo/escolaplay-antigo/`, tira
`arquivo` da lista em `_config.yml` e publica.

O EscolaPlay novo lê desses dados o nome, o ano, os pontos e a sequência, para criar o perfil. Nunca os altera.
