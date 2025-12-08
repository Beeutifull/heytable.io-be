const templateService = {
  getMenuTemplate() {
    const headers = ['name', 'price', 'categoryName', 'aliases', 'modifiers'];
    const examples = [
      ['Espresso', '150', 'Topli napici', 'kafa|espreso', 'bez šećera|sa mlekom'],
      ['Kapućino', '200', 'Topli napici', 'cappuccino|kapucino', 'veliki|mali|bez šećera'],
      ['Coca-Cola', '180', 'Bezalkoholna pića', 'kola|cola', 'sa ledom|bez leda'],
      ['Cheesecake', '350', 'Deserti', 'kolač sa sirom', ''],
      ['Pivo točeno', '250', 'Alkoholna pića', 'pivo|beer', 'malo|veliko']
    ];

    const csvLines = [
      headers.join(','),
      ...examples.map((row) =>
        row.map((cell) => (cell.includes(',') || cell.includes('|') ? `"${cell}"` : cell)).join(',')
      )
    ];

    return csvLines.join('\n');
  },

  getTablesTemplate() {
    const headers = ['tableNumber'];
    const examples = [['Sto 1'], ['Sto 2'], ['Sto 3'], ['Bašta 1'], ['Bašta 2'], ['VIP 1']];

    const csvLines = [headers.join(','), ...examples.map((row) => row.join(','))];

    return csvLines.join('\n');
  },

  // Generiši niz stolova od 1 do N
  generateTableNumbers(count, prefix = 'Sto') {
    const tables = [];
    for (let i = 1; i <= count; i++) {
      tables.push({ tableNumber: `${prefix} ${i}` });
    }
    return tables;
  }
};

module.exports = templateService;
