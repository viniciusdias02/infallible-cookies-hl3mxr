import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { LogOut, Trash2, Eye, EyeOff, Upload } from "lucide-react";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState("resumo");
  const [showPassword, setShowPassword] = useState(false);

  // Paleta de Cores Oficial da Strategic Plan
  const brandColors = {
    primary: "#172672",
    dark: "#020411",
    light: "#f2f2f2",
    accent: "#3e002d",
    success: "#1b4d3e",
    danger: "#8b0000",
  };

  const [clientData, setClientData] = useState({
    transactions: [],
    categories: [
      "Moradia",
      "Alimentação",
      "Transporte",
      "Saúde",
      "Lazer",
      "Educação",
      "Utilidades",
      "Investimentos",
    ],
    patrimonio: {
      imoveis: 0,
      veiculos: 0,
      investimentos: 0,
      caixa: 0,
      outros: 0,
    },
    rentabilidade: {
      percentual: 0,
      valorGanho: 0,
    },
    metas: [],
    mesAtual: new Date().toLocaleString("pt-BR", {
      month: "long",
      year: "numeric",
    }),
  });

  const [formData, setFormData] = useState({
    descricao: "",
    categoria: "Moradia",
    valor: "",
    data: new Date().toISOString().split("T")[0],
    tipo: "despesa",
  });

  const clientes = Array.from({ length: 60 }, (_, i) => ({
    id: i + 1,
    nome: `Cliente ${i + 1}`,
    email: `cliente${i + 1}@email.com`,
    senha: "1234",
  }));

  useEffect(() => {
    if (currentUser) {
      const savedData = localStorage.getItem(`cliente_${currentUser.id}`);
      if (savedData) {
        setClientData(JSON.parse(savedData));
      }
    }
  }, [currentUser]);

  const salvarDados = (dados) => {
    if (currentUser) {
      localStorage.setItem(`cliente_${currentUser.id}`, JSON.stringify(dados));
      setClientData(dados);
    }
  };

  const handleLogin = () => {
    const cliente = clientes.find(
      (c) => c.email === password || c.id.toString() === password
    );
    if (cliente && password === cliente.senha) {
      setCurrentUser(cliente);
      setIsLoggedIn(true);
      setPassword("");
    } else {
      alert("Email/ID ou senha inválidos");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setPassword("");
  };

  const adicionarTransacao = () => {
    if (formData.descricao && formData.valor) {
      const novaTransacao = {
        id: Date.now(),
        ...formData,
        valor: parseFloat(formData.valor),
        data: formData.data || new Date().toISOString().split("T")[0],
      };
      salvarDados({
        ...clientData,
        transactions: [...clientData.transactions, novaTransacao],
      });
      setFormData({
        descricao: "",
        categoria: "Moradia",
        valor: "",
        data: new Date().toISOString().split("T")[0],
        tipo: "despesa",
      });
    }
  };

  const deletarTransacao = (id) => {
    salvarDados({
      ...clientData,
      transactions: clientData.transactions.filter((t) => t.id !== id),
    });
  };

  const atualizarPatrimonio = (campo, valor) => {
    salvarDados({
      ...clientData,
      patrimonio: {
        ...clientData.patrimonio,
        [campo]: parseFloat(valor) || 0,
      },
    });
  };

  const atualizarRentabilidade = (campo, valor) => {
    salvarDados({
      ...clientData,
      rentabilidade: {
        ...clientData.rentabilidade,
        [campo]: parseFloat(valor) || 0,
      },
    });
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const rows = text.split("\n");
      const novasTransacoes = [];

      for (let i = 1; i < rows.length; i++) {
        const cols = rows[i].split(",");
        if (cols.length >= 3 && cols[0].trim() !== "") {
          const dataStr = cols[0].trim();
          const descricao = cols[1]?.trim() || "Importado";
          const valor =
            parseFloat(cols[2]?.replace(/[^0-9,-]+/g, "").replace(",", ".")) ||
            0;
          const categoria = cols[3]?.trim() || "Outros";
          const tipo = cols[4]?.trim().toLowerCase().includes("renda")
            ? "renda"
            : "despesa";

          if (valor > 0) {
            novasTransacoes.push({
              id: Date.now() + i,
              data: dataStr || new Date().toISOString().split("T")[0],
              descricao,
              valor,
              categoria,
              tipo,
            });
          }
        }
      }

      if (novasTransacoes.length > 0) {
        salvarDados({
          ...clientData,
          transactions: [...clientData.transactions, ...novasTransacoes],
        });
        alert(`${novasTransacoes.length} lançamentos importados com sucesso!`);
      } else {
        alert("Nenhum dado válido encontrado no CSV. Verifique a formatação.");
      }
    };
    reader.readAsText(file);
  };

  const totalGastos = clientData.transactions
    .filter((t) => t.tipo === "despesa")
    .reduce((sum, t) => sum + t.valor, 0);
  const totalRendas = clientData.transactions
    .filter((t) => t.tipo === "renda")
    .reduce((sum, t) => sum + t.valor, 0);
  const saldoMes = totalRendas - totalGastos;
  const totalPatrimonio = Object.values(clientData.patrimonio).reduce(
    (sum, val) => sum + val,
    0
  );

  const patrimonioChartData = Object.entries(clientData.patrimonio)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      value,
    }));

  const chartColors = [
    brandColors.primary,
    brandColors.dark,
    brandColors.accent,
    "#4A5B9C",
    "#788199",
  ];

  if (!isLoggedIn) {
    return (
      <div
        style={{
          backgroundColor: brandColors.dark,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Sora', sans-serif",
        }}
      >
        <div
          style={{
            background: "white",
            padding: "60px",
            borderRadius: "4px",
            width: "100%",
            maxWidth: "440px",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <h1
              style={{
                fontSize: "36px",
                color: brandColors.primary,
                margin: "0 0 8px 0",
                fontWeight: "700",
                letterSpacing: "-1px",
              }}
            >
              Strategic Plan
            </h1>
            <p
              style={{
                color: brandColors.dark,
                margin: "0",
                fontSize: "13px",
                fontWeight: "400",
              }}
            >
              Onde a estratégia encontra o crescimento.
            </p>
          </div>
          <div style={{ marginBottom: "24px" }}>
            <input
              type="text"
              placeholder="Email ou ID do cliente"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleLogin()}
              style={{
                width: "100%",
                padding: "14px",
                border: `1px solid ${brandColors.light}`,
                borderRadius: "4px",
                fontSize: "14px",
                boxSizing: "border-box",
              }}
            />
          </div>
          <div style={{ marginBottom: "32px", position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleLogin()}
              style={{
                width: "100%",
                padding: "14px",
                paddingRight: "40px",
                border: `1px solid ${brandColors.light}`,
                borderRadius: "4px",
                fontSize: "14px",
                boxSizing: "border-box",
              }}
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "12px",
                top: "14px",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button
            onClick={handleLogin}
            style={{
              width: "100%",
              padding: "16px",
              backgroundColor: brandColors.primary,
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            Acessar Painel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: brandColors.light,
        minHeight: "100vh",
        fontFamily: "'Sora', sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&display=swap');
        * { box-sizing: border-box; }
        .tab-btn { padding: 16px 24px; border: none; background: transparent; color: #666; cursor: pointer; font-weight: 600; border-bottom: 2px solid transparent; transition: all 0.3s; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; }
        .tab-btn.active { color: ${brandColors.dark}; border-bottom-color: ${brandColors.primary}; }
        .card { background: white; padding: 32px; border-radius: 4px; border: 1px solid #e5e7eb; margin-bottom: 24px; }
      `}</style>

      <div
        style={{
          backgroundColor: brandColors.dark,
          color: "white",
          padding: "20px 40px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1 style={{ margin: "0", fontSize: "24px", fontWeight: "700" }}>
          Strategic Plan
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <p style={{ margin: "0", fontSize: "13px", color: "#a0aabf" }}>
            Olá,{" "}
            <span style={{ color: "white", fontWeight: "600" }}>
              {currentUser?.nome}
            </span>
          </p>
          <button
            onClick={handleLogout}
            style={{
              padding: "8px 16px",
              background: "transparent",
              border: "1px solid #4A5B9C",
              color: "white",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "12px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <LogOut size={14} /> SAIR
          </button>
        </div>
      </div>

      <div
        style={{
          backgroundColor: "white",
          borderBottom: "1px solid #e5e7eb",
          padding: "0 40px",
          display: "flex",
          gap: "16px",
        }}
      >
        {["resumo", "transacoes", "patrimonio"].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "resumo"
              ? "Visão Geral"
              : tab === "transacoes"
              ? "Lançamentos & Planilhas"
              : "Evolução Patrimonial"}
          </button>
        ))}
      </div>

      <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto" }}>
        {activeTab === "resumo" && (
          <div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "24px",
                marginBottom: "40px",
              }}
            >
              <div
                style={{
                  backgroundColor: "white",
                  padding: "24px",
                  borderRadius: "4px",
                  border: "1px solid #e5e7eb",
                  borderTop: `4px solid ${brandColors.dark}`,
                }}
              >
                <p
                  style={{
                    color: "#666",
                    margin: "0 0 16px 0",
                    fontSize: "11px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                  }}
                >
                  Patrimônio Total
                </p>
                <h3
                  style={{
                    margin: "0 0 8px 0",
                    fontSize: "32px",
                    color: brandColors.dark,
                    fontWeight: "700",
                  }}
                >
                  R${" "}
                  {totalPatrimonio.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                  })}
                </h3>
              </div>
              <div
                style={{
                  backgroundColor: "white",
                  padding: "24px",
                  borderRadius: "4px",
                  border: "1px solid #e5e7eb",
                }}
              >
                <p
                  style={{
                    color: "#666",
                    margin: "0 0 16px 0",
                    fontSize: "11px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                  }}
                >
                  Receitas do Mês
                </p>
                <h3
                  style={{
                    margin: "0 0 8px 0",
                    fontSize: "24px",
                    color: brandColors.primary,
                    fontWeight: "600",
                  }}
                >
                  R${" "}
                  {totalRendas.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                  })}
                </h3>
              </div>
              <div
                style={{
                  backgroundColor: "white",
                  padding: "24px",
                  borderRadius: "4px",
                  border: "1px solid #e5e7eb",
                }}
              >
                <p
                  style={{
                    color: "#666",
                    margin: "0 0 16px 0",
                    fontSize: "11px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                  }}
                >
                  Despesas do Mês
                </p>
                <h3
                  style={{
                    margin: "0 0 8px 0",
                    fontSize: "24px",
                    color: brandColors.accent,
                    fontWeight: "600",
                  }}
                >
                  R${" "}
                  {totalGastos.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                  })}
                </h3>
              </div>
            </div>
          </div>
        )}

        {activeTab === "transacoes" && (
          <div>
            <div
              className="card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "#fafafa",
              }}
            >
              <div>
                <h3
                  style={{
                    margin: "0 0 8px 0",
                    color: brandColors.dark,
                    fontSize: "16px",
                    fontWeight: "600",
                  }}
                >
                  Importar Planilha Mensal (CSV)
                </h3>
                <p style={{ margin: "0", fontSize: "12px", color: "#666" }}>
                  Selecione arquivos como "Planilha Financeira - Janeiro.csv"
                </p>
              </div>
              <div>
                <input
                  type="file"
                  id="csvUpload"
                  accept=".csv"
                  onChange={handleFileUpload}
                  style={{ display: "none" }}
                />
                <label
                  htmlFor="csvUpload"
                  style={{
                    padding: "12px 24px",
                    backgroundColor: brandColors.dark,
                    color: "white",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "13px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <Upload size={16} /> Importar Arquivo .CSV
                </label>
              </div>
            </div>

            <div className="card">
              <h3
                style={{
                  margin: "0 0 24px 0",
                  color: brandColors.dark,
                  fontSize: "16px",
                  fontWeight: "600",
                }}
              >
                Lançamento Manual
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "16px",
                  alignItems: "end",
                }}
              >
                <div>
                  <label
                    style={{
                      fontSize: "11px",
                      color: "#666",
                      display: "block",
                      marginBottom: "8px",
                    }}
                  >
                    DESCRIÇÃO
                  </label>
                  <input
                    type="text"
                    value={formData.descricao}
                    onChange={(e) =>
                      setFormData({ ...formData, descricao: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "12px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "4px",
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      fontSize: "11px",
                      color: "#666",
                      display: "block",
                      marginBottom: "8px",
                    }}
                  >
                    VALOR (R$)
                  </label>
                  <input
                    type="number"
                    value={formData.valor}
                    onChange={(e) =>
                      setFormData({ ...formData, valor: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "12px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "4px",
                    }}
                  />
                </div>
                <button
                  onClick={adicionarTransacao}
                  style={{
                    padding: "12px",
                    backgroundColor: brandColors.primary,
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  REGISTRAR
                </button>
              </div>
            </div>

            <div className="card" style={{ padding: "0" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid #e5e7eb",
                      backgroundColor: "#fafafa",
                    }}
                  >
                    <th
                      style={{
                        padding: "16px",
                        textAlign: "left",
                        color: "#666",
                        fontSize: "11px",
                      }}
                    >
                      DATA
                    </th>
                    <th
                      style={{
                        padding: "16px",
                        textAlign: "left",
                        color: "#666",
                        fontSize: "11px",
                      }}
                    >
                      DESCRIÇÃO
                    </th>
                    <th
                      style={{
                        padding: "16px",
                        textAlign: "right",
                        color: "#666",
                        fontSize: "11px",
                      }}
                    >
                      VALOR
                    </th>
                    <th
                      style={{
                        padding: "16px",
                        textAlign: "center",
                        color: "#666",
                        fontSize: "11px",
                      }}
                    >
                      AÇÃO
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {clientData.transactions
                    .slice()
                    .reverse()
                    .map((t) => (
                      <tr
                        key={t.id}
                        style={{ borderBottom: "1px solid #f2f2f2" }}
                      >
                        <td style={{ padding: "16px", fontSize: "13px" }}>
                          {t.data}
                        </td>
                        <td
                          style={{
                            padding: "16px",
                            fontSize: "13px",
                            fontWeight: "500",
                          }}
                        >
                          {t.descricao}
                        </td>
                        <td
                          style={{
                            padding: "16px",
                            fontSize: "13px",
                            textAlign: "right",
                          }}
                        >
                          R${" "}
                          {t.valor.toLocaleString("pt-BR", {
                            minimumFractionDigits: 2,
                          })}
                        </td>
                        <td style={{ padding: "16px", textAlign: "center" }}>
                          <button
                            onClick={() => deletarTransacao(t.id)}
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              color: "#999",
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "patrimonio" && (
          <div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr",
                gap: "24px",
                marginBottom: "24px",
              }}
            >
              <div
                className="card"
                style={{
                  marginBottom: 0,
                  borderTop: `4px solid ${brandColors.primary}`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "24px",
                  }}
                >
                  <div>
                    <h3
                      style={{
                        margin: "0 0 8px 0",
                        color: brandColors.dark,
                        fontSize: "16px",
                        fontWeight: "600",
                      }}
                    >
                      Patrimônio Líquido Total
                    </h3>
                    <p style={{ margin: "0", fontSize: "12px", color: "#666" }}>
                      Soma de todos os seus ativos estruturados.
                    </p>
                  </div>
                  <h2
                    style={{
                      margin: "0",
                      fontSize: "36px",
                      color: brandColors.dark,
                      fontWeight: "700",
                    }}
                  >
                    R${" "}
                    {totalPatrimonio.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                    })}
                  </h2>
                </div>

                <div
                  style={{
                    height: "200px",
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {totalPatrimonio > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={patrimonioChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {patrimonioChartData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={chartColors[index % chartColors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) =>
                            `R$ ${value.toLocaleString("pt-BR")}`
                          }
                        />
                        <Legend
                          layout="vertical"
                          verticalAlign="middle"
                          align="right"
                          wrapperStyle={{ fontSize: "12px" }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p
                      style={{
                        color: "#999",
                        fontSize: "13px",
                        textAlign: "center",
                        width: "100%",
                      }}
                    >
                      Adicione valores abaixo para visualizar o gráfico.
                    </p>
                  )}
                </div>
              </div>

              <div
                className="card"
                style={{
                  marginBottom: 0,
                  borderTop: `4px solid ${brandColors.accent}`,
                }}
              >
                <h3
                  style={{
                    margin: "0 0 24px 0",
                    color: brandColors.dark,
                    fontSize: "16px",
                    fontWeight: "600",
                  }}
                >
                  Rentabilidade da Carteira
                </h3>
                <div style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "block",
                      color: "#666",
                      fontWeight: "600",
                      marginBottom: "8px",
                      fontSize: "11px",
                      textTransform: "uppercase",
                    }}
                  >
                    Desempenho no Mês (%)
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="number"
                      step="0.01"
                      value={clientData.rentabilidade.percentual}
                      onChange={(e) =>
                        atualizarRentabilidade("percentual", e.target.value)
                      }
                      style={{
                        width: "100%",
                        padding: "12px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "4px",
                        fontSize: "20px",
                        fontWeight: "600",
                        color:
                          clientData.rentabilidade.percentual >= 0
                            ? brandColors.success
                            : brandColors.danger,
                      }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        right: "16px",
                        top: "14px",
                        fontSize: "16px",
                        fontWeight: "600",
                        color: "#999",
                      }}
                    >
                      %
                    </span>
                  </div>
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      color: "#666",
                      fontWeight: "600",
                      marginBottom: "8px",
                      fontSize: "11px",
                      textTransform: "uppercase",
                    }}
                  >
                    Ganho em Capital (R$)
                  </label>
                  <input
                    type="number"
                    value={clientData.rentabilidade.valorGanho}
                    onChange={(e) =>
                      atualizarRentabilidade("valorGanho", e.target.value)
                    }
                    style={{
                      width: "100%",
                      padding: "12px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "4px",
                      fontSize: "16px",
                      fontWeight: "600",
                      color: brandColors.dark,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="card">
              <h3
                style={{
                  margin: "0 0 24px 0",
                  color: brandColors.dark,
                  fontSize: "16px",
                  fontWeight: "600",
                }}
              >
                Alocação Detalhada (Separado)
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "24px",
                }}
              >
                {Object.entries(clientData.patrimonio).map(([campo, valor]) => (
                  <div key={campo}>
                    <label
                      style={{
                        display: "block",
                        color: "#666",
                        fontWeight: "600",
                        marginBottom: "8px",
                        fontSize: "11px",
                        textTransform: "uppercase",
                      }}
                    >
                      {campo === "imoveis"
                        ? "🏡 Imóveis"
                        : campo === "veiculos"
                        ? "🚗 Veículos"
                        : campo === "investimentos"
                        ? "📈 Investimentos"
                        : campo === "caixa"
                        ? "💵 Caixa/Contas"
                        : "Outros"}
                    </label>
                    <input
                      type="number"
                      value={valor}
                      onChange={(e) =>
                        atualizarPatrimonio(campo, e.target.value)
                      }
                      style={{
                        width: "100%",
                        padding: "12px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "4px",
                        fontSize: "16px",
                        fontWeight: "600",
                        color: brandColors.primary,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
