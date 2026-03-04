import { useState, useRef, useEffect } from "react";

const TASKS = [
  {
    id: 1,
    level: "🟢 Базовый",
    title: "Клад пирата",
    description: "Пират зарыл клад. Найди все точки на координатной плоскости и соедини их по порядку — получишь X, который укажет на клад!",
    points: [
      { label: "A", x: -3, y: 4, order: 1 },
      { label: "B", x: 3, y: 4, order: 2 },
      { label: "C", x: 0, y: -1, order: 3 },
      { label: "D", x: -3, y: 4, order: 4 },
      { label: "E", x: 3, y: -1, order: 5 },
      { label: "F", x: -3, y: -1, order: 6 },
      { label: "G", x: 0, y: 4, order: 7 },
      { label: "H", x: 3, y: -1, order: 8 },
    ],
    questions: [
      "В каком квадранте находится точка A(-3, 4)?",
      "Какие точки лежат на одной горизонтали (одинаковый y)?",
      "Найди точку, симметричную B(3,4) относительно оси Oy",
    ],
    answers: ["II квадрант", "A, B, G (y=4) и C, E, F, H (y=-1)", "Точка (-3, 4) — это точка A"],
    color: "#f59e0b",
  },
  {
    id: 2,
    level: "🟡 Средний",
    title: "Город на карте",
    description: "На карте города оси координат проходят через центральный парк. Определи, в каком районе находятся здания.",
    buildings: [
      { name: "Школа", x: 2, y: 3, emoji: "🏫" },
      { name: "Больница", x: -4, y: 1, emoji: "🏥" },
      { name: "Магазин", x: -2, y: -3, emoji: "🏪" },
      { name: "Стадион", x: 3, y: -2, emoji: "🏟️" },
      { name: "Банк", x: 0, y: 2, emoji: "🏦" },
      { name: "Парк", x: 0, y: 0, emoji: "🌳" },
    ],
    questions: [
      "Какое здание находится в III квадранте?",
      "Какие здания лежат на осях координат?",
      "Чему равно расстояние от Школы до оси Ox? До оси Oy?",
      "Найди здание, симметричное Стадиону относительно оси Ox",
    ],
    answers: [
      "Магазин (-2, -3)",
      "Банк (0, 2) — на оси Oy; Парк (0, 0) — в начале координат",
      "До Ox = 3 единицы, до Oy = 2 единицы",
      "Симметричная точка (3, 2) — рядом со Школой!",
    ],
    color: "#3b82f6",
  },
  {
    id: 3,
    level: "🔴 Сложный",
    title: "Движение робота",
    description: "Робот стартует из точки (0, 0). Следуй командам и найди финальную точку. Потом запиши маршрут в виде координат.",
    commands: [
      { step: 1, cmd: "Иди 3 шага вправо", result: "(3, 0)" },
      { step: 2, cmd: "Иди 4 шага вверх", result: "(3, 4)" },
      { step: 3, cmd: "Иди 5 шагов влево", result: "(-2, 4)" },
      { step: 4, cmd: "Иди 6 шагов вниз", result: "(-2, -2)" },
      { step: 5, cmd: "Иди 2 шага вправо", result: "(0, -2)" },
    ],
    questions: [
      "Где окажется робот после всех команд?",
      "Какой общий путь прошёл робот (сумма всех шагов)?",
      "На каких этапах робот пересекал ось Ox? Oy?",
      "★ Придумай маршрут из 4 команд, чтобы робот вернулся в (0,0)",
    ],
    answers: [
      "Финальная точка: (0, -2)",
      "3 + 4 + 5 + 6 + 2 = 20 шагов",
      "Oy пересекает на шаге 3 (при x=0); Ox пересекает на шаге 4",
      "Пример: вправо 2, вверх 2, влево 2, вниз 2",
    ],
    color: "#ef4444",
  },
  {
    id: 4,
    level: "⭐ Творческий",
    title: "Пиксель-арт",
    description: "Соедини точки по порядку и раскрась — получится картинка! Угадай, что получится, ДО того как нарисуешь.",
    hint: "Подсказка: это животное умеет летать и говорить «Кра!»",
    pixelPoints: [
      [[-2,4],[-1,5],[0,5],[1,4],[2,3],[2,1],[1,0],[0,0],[-1,0],[-2,1],[-2,3],[-2,4]],
      [[-1,2],[0,3],[1,2]],
      [[-0.5,1.5],[0,1],[0.5,1.5]],
    ],
    questions: [
      "Запиши координаты всех точек, лежащих в I квадранте",
      "Какая точка является самой высокой (наибольший y)?",
      "Найди точки, симметричные относительно оси Oy",
      "★ Придумай своё слово/фигуру из 8+ точек и запиши координаты",
    ],
    answers: [
      "I квадрант: (1,5), (2,3), (2,1), (1,0), (1,2), (0.5,1.5)",
      "Самая высокая: (-1,5) и (0,5) и (1,5) — y=5",
      "(-2,4) и (2,4); (-1,5) и (1,5); (-2,1) и (2,1); (-1,0) и (1,0)",
      "Творческое задание!",
    ],
    color: "#8b5cf6",
  },
];

const GRID_SIZE = 6;
const CELL = 44;
const OFFSET = GRID_SIZE * CELL;
const SVG_SIZE = OFFSET * 2 + CELL;

function Grid({ task }) {
  const toSvg = (v) => OFFSET + v * CELL;

  const points = task.points || task.buildings?.map(b => ({ ...b, label: b.emoji || b.name[0] })) || [];

  return (
    <svg width={SVG_SIZE} height={SVG_SIZE} style={{ display: "block", margin: "0 auto" }}>
      {/* Grid lines */}
      {Array.from({ length: GRID_SIZE * 2 + 1 }, (_, i) => i - GRID_SIZE).map(v => (
        <g key={v}>
          <line x1={toSvg(v)} y1={0} x2={toSvg(v)} y2={SVG_SIZE}
            stroke={v === 0 ? "#1e293b" : "#e2e8f0"} strokeWidth={v === 0 ? 2 : 1} />
          <line x1={0} y1={toSvg(v)} x2={SVG_SIZE} y2={toSvg(v)}
            stroke={v === 0 ? "#1e293b" : "#e2e8f0"} strokeWidth={v === 0 ? 2 : 1} />
          {v !== 0 && (
            <>
              <text x={toSvg(v)} y={toSvg(0) + 16} textAnchor="middle" fontSize="11" fill="#94a3b8">{v}</text>
              <text x={toSvg(0) + 14} y={toSvg(-v) + 4} textAnchor="start" fontSize="11" fill="#94a3b8">{v}</text>
            </>
          )}
        </g>
      ))}
      {/* Axes arrows */}
      <text x={SVG_SIZE - 8} y={toSvg(0) + 5} fontSize="14" fill="#1e293b">x</text>
      <text x={toSvg(0) + 5} y={12} fontSize="14" fill="#1e293b">y</text>

      {/* Points */}
      {points.map((pt, i) => (
        <g key={i}>
          <circle cx={toSvg(pt.x)} cy={toSvg(-pt.y)} r={6} fill={task.color} stroke="white" strokeWidth={2} />
          <text x={toSvg(pt.x) + 9} y={toSvg(-pt.y) - 7} fontSize="12" fontWeight="bold" fill={task.color}>
            {pt.label || pt.emoji || pt.name}
          </text>
          <text x={toSvg(pt.x) + 9} y={toSvg(-pt.y) + 6} fontSize="10" fill="#64748b">
            ({pt.x},{pt.y})
          </text>
        </g>
      ))}
    </svg>
  );
}

function TaskCard({ task, isActive, onClick }) {
  const [showAnswers, setShowAnswers] = useState(false);
  const [openQ, setOpenQ] = useState(null);

  return (
    <div style={{
      background: "white",
      borderRadius: 20,
      border: `2px solid ${isActive ? task.color : "#e2e8f0"}`,
      marginBottom: 20,
      overflow: "hidden",
      boxShadow: isActive ? `0 8px 30px ${task.color}30` : "0 2px 8px rgba(0,0,0,0.06)",
      transition: "all 0.3s ease",
    }}>
      <div
        onClick={onClick}
        style={{
          padding: "20px 24px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 16,
          background: isActive ? `${task.color}10` : "white",
        }}
      >
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: task.color, display: "flex", alignItems: "center",
          justifyContent: "center", fontSize: 22, flexShrink: 0,
        }}>
          {task.id}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: task.color, fontWeight: 700, marginBottom: 2 }}>{task.level}</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#1e293b" }}>{task.title}</div>
        </div>
        <div style={{ fontSize: 22, color: task.color, transform: isActive ? "rotate(90deg)" : "none", transition: "0.2s" }}>▶</div>
      </div>

      {isActive && (
        <div style={{ padding: "0 24px 24px" }}>
          <p style={{ color: "#475569", lineHeight: 1.6, marginBottom: 20, fontSize: 15 }}>{task.description}</p>

          {task.hint && (
            <div style={{ background: "#fef3c7", borderRadius: 10, padding: "10px 16px", marginBottom: 16, fontSize: 14, color: "#92400e" }}>
              💡 {task.hint}
            </div>
          )}

          <Grid task={task} />

          {/* Robot commands */}
          {task.commands && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontWeight: 700, color: "#1e293b", marginBottom: 10 }}>📋 Команды:</div>
              {task.commands.map(c => (
                <div key={c.step} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "8px 12px", background: "#f8fafc", borderRadius: 8, marginBottom: 6,
                }}>
                  <div style={{ width: 24, height: 24, background: task.color, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 12, fontWeight: 700 }}>{c.step}</div>
                  <span style={{ flex: 1, color: "#374151", fontSize: 14 }}>{c.cmd}</span>
                  <span style={{ color: task.color, fontWeight: 700, fontSize: 13, fontFamily: "monospace" }}>→ {c.result}</span>
                </div>
              ))}
            </div>
          )}

          {/* Questions */}
          <div style={{ marginTop: 24 }}>
            <div style={{ fontWeight: 700, color: "#1e293b", marginBottom: 12, fontSize: 16 }}>❓ Вопросы:</div>
            {task.questions.map((q, i) => (
              <div key={i} style={{ marginBottom: 10 }}>
                <div
                  onClick={() => setOpenQ(openQ === i ? null : i)}
                  style={{
                    display: "flex", alignItems: "flex-start", gap: 10,
                    padding: "12px 16px", background: "#f8fafc",
                    borderRadius: 10, cursor: "pointer",
                    border: openQ === i ? `1.5px solid ${task.color}` : "1.5px solid transparent",
                    transition: "0.2s",
                  }}
                >
                  <div style={{ width: 24, height: 24, background: `${task.color}20`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: task.color, fontWeight: 700, fontSize: 12, flexShrink: 0 }}>{i + 1}</div>
                  <span style={{ flex: 1, color: "#374151", fontSize: 14, lineHeight: 1.5 }}>{q}</span>
                  <span style={{ color: "#94a3b8", fontSize: 12 }}>{openQ === i ? "▲" : "▼"} ответ</span>
                </div>
                {openQ === i && (
                  <div style={{ marginTop: 4, padding: "10px 16px", background: `${task.color}10`, borderRadius: 10, fontSize: 14, color: "#1e293b", borderLeft: `3px solid ${task.color}` }}>
                    ✅ {task.answers[i]}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Building table */}
          {task.buildings && (
            <div style={{ marginTop: 20, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ background: `${task.color}15` }}>
                    <th style={{ padding: "8px 12px", textAlign: "left", color: task.color }}>Здание</th>
                    <th style={{ padding: "8px 12px", textAlign: "center", color: task.color }}>Координаты</th>
                    <th style={{ padding: "8px 12px", textAlign: "center", color: task.color }}>Квадрант</th>
                  </tr>
                </thead>
                <tbody>
                  {task.buildings.map((b, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "8px 12px" }}>{b.emoji} {b.name}</td>
                      <td style={{ padding: "8px 12px", textAlign: "center", fontFamily: "monospace", fontWeight: 600, color: task.color }}>({b.x}, {b.y})</td>
                      <td style={{ padding: "8px 12px", textAlign: "center", color: "#64748b" }}>
                        {b.x > 0 && b.y > 0 ? "I" : b.x < 0 && b.y > 0 ? "II" : b.x < 0 && b.y < 0 ? "III" : b.x > 0 && b.y < 0 ? "IV" : "Ось"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [activeTask, setActiveTask] = useState(1);

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f9ff 0%, #faf5ff 100%)", padding: "24px 16px", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>📐</div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: "#1e293b", margin: 0, lineHeight: 1.2 }}>
            Декартова система координат
          </h1>
          <p style={{ color: "#64748b", marginTop: 8, fontSize: 15 }}>7 класс · 4 задания · от простого к сложному</p>

          {/* Legend */}
          <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 16, flexWrap: "wrap" }}>
            {[["I", "+x, +y"], ["II", "−x, +y"], ["III", "−x, −y"], ["IV", "+x, −y"]].map(([q, hint]) => (
              <div key={q} style={{ background: "white", borderRadius: 10, padding: "8px 14px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", textAlign: "center" }}>
                <div style={{ fontWeight: 800, fontSize: 16, color: "#1e293b" }}>{q} квадрант</div>
                <div style={{ fontSize: 12, color: "#64748b", fontFamily: "monospace" }}>{hint}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks */}
        {TASKS.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            isActive={activeTask === task.id}
            onClick={() => setActiveTask(activeTask === task.id ? null : task.id)}
          />
        ))}

        {/* Theory card */}
        <div style={{ background: "white", borderRadius: 20, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0" }}>
          <h3 style={{ margin: "0 0 16px", color: "#1e293b", fontSize: 18 }}>📚 Шпаргалка</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[
              ["Точка M(x, y)", "x — абсцисса (по горизонтали)\ny — ордината (по вертикали)"],
              ["Начало координат", "Точка O(0, 0) — пересечение осей"],
              ["Симметрия по Ox", "M(x, y) → M'(x, −y)"],
              ["Симметрия по Oy", "M(x, y) → M'(−x, y)"],
            ].map(([term, desc]) => (
              <div key={term} style={{ background: "#f8fafc", borderRadius: 12, padding: "12px 14px" }}>
                <div style={{ fontWeight: 700, color: "#6366f1", fontSize: 13, marginBottom: 4 }}>{term}</div>
                <div style={{ color: "#475569", fontSize: 13, lineHeight: 1.5, whiteSpace: "pre-line" }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>

        <p style={{ textAlign: "center", color: "#94a3b8", fontSize: 13, marginTop: 24 }}>
          Нажми на задание чтобы открыть · Нажми на вопрос чтобы увидеть ответ
        </p>
      </div>
    </div>
  );
}