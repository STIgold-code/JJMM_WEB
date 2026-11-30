// Fecha de publicación de un artículo: día y hora de Lima tal como los escribe
// `<input type="datetime-local">` (AAAA-MM-DDTHH:MM). Lima está en UTC−5 todo el año (sin horario
// de verano), así que la hora de pared se convierte a un instante sin depender del huso del
// navegador ni del servidor, y el sitio (que lee la fecha en hora de Lima) muestra el mismo día.
const PATRON = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/
const PRIMER_ANIO = 2000
const ULTIMO_ANIO = 2100
const HORAS_DE_LIMA_A_UTC = 5

const PARTES = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Lima',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

interface Partes {
  anio: number
  mes: number
  dia: number
  hora: number
  minuto: number
}

const leerPartes = (partes: RegExpExecArray): Partes => ({
  anio: Number(partes[1]),
  mes: Number(partes[2]),
  dia: Number(partes[3]),
  hora: Number(partes[4]),
  minuto: Number(partes[5]),
})

const existe = ({ anio, mes, dia }: Partes): boolean => {
  const fecha = new Date(Date.UTC(anio, mes - 1, dia))
  return fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia
}

function partesValidas(valor: string): Partes | null {
  const coincidencia = PATRON.exec(valor)
  if (!coincidencia) return null
  const partes = leerPartes(coincidencia)
  const enRango = partes.anio >= PRIMER_ANIO && partes.anio <= ULTIMO_ANIO
  if (!enRango || partes.hora > 23 || partes.minuto > 59) return null
  return existe(partes) ? partes : null
}

// El valor del formulario, o `null` si no es una fecha y hora que existe.
export function leerFechaYHora(valor: unknown): string | null {
  if (typeof valor !== 'string') return null
  return partesValidas(valor) ? valor : null
}

// Hora de Lima → instante ISO (lo que guarda Payload).
export function instanteDeLima(fechaYHora: string): string {
  const partes = partesValidas(fechaYHora)
  if (!partes) throw new RangeError(`Fecha y hora inválida: ${fechaYHora}`)
  const { anio, mes, dia, hora, minuto } = partes
  return new Date(Date.UTC(anio, mes - 1, dia, hora + HORAS_DE_LIMA_A_UTC, minuto)).toISOString()
}

// Instante guardado → hora de Lima para el formulario.
export function fechaYHoraEnLima(instante: Date): string {
  const valor = (tipo: string) =>
    PARTES.formatToParts(instante).find((parte) => parte.type === tipo)?.value ?? ''
  return `${valor('year')}-${valor('month')}-${valor('day')}T${valor('hour')}:${valor('minute')}`
}
