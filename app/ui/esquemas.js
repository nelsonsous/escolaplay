// Esquemas em SVG com partes marcadas. Cada um é uma função pura: recebe o visual e devolve
//   {w, h, max?, corpo, alt, partes: {chave: [x, y, nome, explicação, lado]}}   lado (facultativo): onde o nome fica melhor, 'c' cima, 'b' baixo, 'e' esquerda, 'd' direita.
// O desenho mostra a situação sem a resposta: nomes, letras e «?» são postos por figura.js. Como se escrevem: esquemas/GUIA.md. Exemplos de todos: testes/exemplos/.
import * as ceu from './esquemas/ceu.js';
import * as numeros from './esquemas/numeros.js';
import * as algebra from './esquemas/algebra.js';
import * as terra from './esquemas/terra.js';
import * as fisica from './esquemas/fisica.js';
import * as historia from './esquemas/historia.js';
import * as linguas from './esquemas/linguas.js';

export const MODULOS = { ceu, numeros, algebra, terra, fisica, historia, linguas };
export const ESQUEMAS = Object.assign({}, ...Object.values(MODULOS).map(m => m.default));
