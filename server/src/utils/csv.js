const toCsv = ({ rows, header, mapRow }) => {
  const lines = [header.join(",")];

  rows.forEach((row) => {
    const values = mapRow(row);
    const escaped = values.map((value) => {
      const str = String(value ?? "").replace(/"/g, '""');
      return `"${str}"`;
    });

    lines.push(escaped.join(","));
  });

  return lines.join("\n");
};

module.exports = { toCsv };
