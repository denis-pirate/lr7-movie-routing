// Поля «Год от / до». Компонент управляемый: значения и обработчики приходят из App.
function YearFilter({ from, to, onFromChange, onToChange, onReset }) {
  return (
    <fieldset className="year-filter">
      <legend>Год выпуска</legend>
      <label>
        от{' '}
        <input
          type="number"
          inputMode="numeric"
          min="1888"
          max="2100"
          value={from}
          onChange={(e) => onFromChange(e.target.value)}
        />
      </label>
      <label>
        до{' '}
        <input
          type="number"
          inputMode="numeric"
          min="1888"
          max="2100"
          value={to}
          onChange={(e) => onToChange(e.target.value)}
        />
      </label>
      <button type="button" className="secondary" onClick={onReset} disabled={!from && !to}>
        Сбросить
      </button>
    </fieldset>
  );
}

export default YearFilter;
