// Código para Apps Script da planilha do Google.
// Ele recebe cada acesso do app e grava uma linha na primeira aba.

function doPost(e) {
  const trava = LockService.getScriptLock();
  try {
    trava.waitLock(10000); // evita que dois acessos gravem na mesma linha
    const dados = JSON.parse(e.postData.contents);
    const aba = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (aba.getLastRow() === 0) {
      aba.appendRow(["Data", "Horário", "Nome", "Atividade", "Horário no aparelho"]);
    }
    const agora = new Date();
    const fuso = "America/Sao_Paulo";
    const linha = aba.getRange(aba.getLastRow() + 1, 1, 1, 5);
    linha.setNumberFormat("@"); // guarda como texto, sem reformatar datas
    linha.setValues([[
      Utilities.formatDate(agora, fuso, "dd/MM/yyyy"),
      Utilities.formatDate(agora, fuso, "HH:mm:ss"),
      limpar(dados.nome),
      limpar(dados.atividade),
      limpar(dados.horarioAparelho)
    ]]);
    SpreadsheetApp.flush();
    return responder({ ok: true });
  } catch (erro) {
    return responder({ ok: false });
  } finally {
    trava.releaseLock();
  }
}

// Limita o tamanho e impede que um texto vire fórmula na planilha
function limpar(valor) {
  return String(valor || "").trim().replace(/^[=+\-@]+/, "").slice(0, 60);
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}
