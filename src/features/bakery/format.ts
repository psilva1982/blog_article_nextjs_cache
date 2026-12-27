export function formatPrice(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function formatTime(isoDate: string) {
  return new Date(isoDate).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' })
}
