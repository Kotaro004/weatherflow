// Códigos WMO de Open-Meteo -> texto en español y tipo de tiempo.
// `kind` decide icono y partículas; `sky` decide cuánto se apaga el cielo.
const CODES = {
  0: ['Despejado', 'clear'],
  1: ['Mayormente despejado', 'clear'],
  2: ['Parcialmente nublado', 'partly'],
  3: ['Cubierto', 'overcast'],
  45: ['Niebla', 'fog'],
  48: ['Niebla con escarcha', 'fog'],
  51: ['Llovizna débil', 'drizzle'],
  53: ['Llovizna', 'drizzle'],
  55: ['Llovizna intensa', 'drizzle'],
  56: ['Llovizna helada', 'sleet'],
  57: ['Llovizna helada intensa', 'sleet'],
  61: ['Lluvia débil', 'rain'],
  63: ['Lluvia', 'rain'],
  65: ['Lluvia intensa', 'rain'],
  66: ['Lluvia helada', 'sleet'],
  67: ['Lluvia helada intensa', 'sleet'],
  71: ['Nevada débil', 'snow'],
  73: ['Nevada', 'snow'],
  75: ['Nevada intensa', 'snow'],
  77: ['Cristales de nieve', 'snow'],
  80: ['Chubascos débiles', 'rain'],
  81: ['Chubascos', 'rain'],
  82: ['Chubascos intensos', 'rain'],
  85: ['Chubascos de nieve', 'snow'],
  86: ['Chubascos de nieve intensos', 'snow'],
  95: ['Tormenta', 'storm'],
  96: ['Tormenta con granizo', 'storm'],
  99: ['Tormenta fuerte con granizo', 'storm'],
};

// Paleta de cielo que usa cada tipo de tiempo (ver data-sky en index.css).
const SKY = {
  clear: 'clear',
  partly: 'partly',
  overcast: 'overcast',
  fog: 'fog',
  drizzle: 'rain',
  rain: 'rain',
  sleet: 'snow',
  snow: 'snow',
  storm: 'storm',
};

export function getWeatherInfo(code) {
  const [label, kind] = CODES[code] ?? ['Tiempo variable', 'overcast'];
  const wet = ['drizzle', 'rain', 'storm'].includes(kind)
    ? 'rain'
    : ['snow', 'sleet'].includes(kind)
      ? 'snow'
      : null;
  return { label, kind, sky: SKY[kind], wet };
}
