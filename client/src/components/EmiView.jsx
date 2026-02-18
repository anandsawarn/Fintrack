import EmiForm from "./EmiForm";
import EmiList from "./EmiList";

const EmiView = ({ emiForm, setEmiForm, emis, onSubmit, onDelete, onPay, onStatusChange, loading }) => {
  return (
    <section className="rounded-3xl bg-white/80 p-6 shadow-xl shadow-clay/20">
      <h2 className="font-display text-2xl">EMIs</h2>
      <p className="text-sm text-dusk">Track upcoming and paid EMIs.</p>
        <EmiForm form={emiForm} setForm={setEmiForm} onSubmit={onSubmit} loading={loading} />
          <EmiList emis={emis} onDelete={onDelete} onEdit={setEmiForm} onPay={onPay} onStatusChange={onStatusChange} />
    </section>
  );
};

export default EmiView;
