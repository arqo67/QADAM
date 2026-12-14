import { useRef, useState } from "react";
import { CircleCheck, Trash2 } from "lucide-react";
import { useStore } from "../state/store.jsx";

const D = {
  ru: {
    reset: "Удалить мои данные",
    confirm: "Удалить все данные QADAM в этом браузере?",
    description:
      "Удалятся ответы теста, результаты, симуляции, сохранённые возможности, история действий, заметки, маршрут, фильтры каталога и локальная статистика. Сохранится только выбранный язык интерфейса. Данные других сайтов не затрагиваются. Отменить удаление нельзя.",
    cancel: "Отмена",
    remove: "Удалить данные",
    done: "Данные QADAM удалены из этого браузера.",
  },
  kz: {
    reset: "Деректерімді өшіру",
    confirm: "Осы браузердегі барлық QADAM деректерін өшіресің бе?",
    description:
      "Тест жауаптары, нәтижелер, симуляциялар, сақталған мүмкіндіктер, әрекеттер тарихы, жазбалар, жоспар, каталог сүзгілері және жергілікті статистика өшіріледі. Тек интерфейс тілі сақталады. Басқа сайттардың деректеріне әсер етпейді. Өшірген соң қалпына келтіру мүмкін емес.",
    cancel: "Бас тарту",
    remove: "Деректерді өшіру",
    done: "QADAM деректері осы браузерден өшірілді.",
  },
};

/** "Delete my data" button with a confirmation dialog. Removes only QADAM's own keys. */
export default function DeleteData({ className = "dash-reset" }) {
  const { lang, resetAll } = useStore();
  const t = D[lang];
  const ref = useRef(null);
  const [done, setDone] = useState(false);
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          setDone(false);
          if (ref.current?.showModal) ref.current.showModal();
          else if (window.confirm(t.confirm)) {
            resetAll();
            setDone(true);
          }
        }}
      >
        <Trash2 size={16} />
        {t.reset}
      </button>
      {done && (
        <p className="v2-done" role="status">
          <CircleCheck size={16} aria-hidden="true" /> {t.done}
        </p>
      )}
      <dialog ref={ref} className="panel dash-dialog" aria-labelledby="clear-title" aria-describedby="clear-info">
        <h2 id="clear-title">{t.confirm}</h2>
        <p id="clear-info">{t.description}</p>
        <div>
          <button className="btn" type="button" autoFocus onClick={() => ref.current?.close()}>
            {t.cancel}
          </button>
          <button
            className="btn v2-danger"
            type="button"
            onClick={() => {
              ref.current?.close();
              resetAll();
              setDone(true);
            }}
          >
            {t.remove}
          </button>
        </div>
      </dialog>
    </>
  );
}
