// Raqur eylem profili: runix-ops
// Runix'in el katmanı (iskender-ops MCP) araçlarını Raqur hamlelerine eşler.
// Taslak ve yalnızca kuru çalıştırma içindir: hiçbir araç çağrılmaz.
// SPDX-License-Identifier: AGPL-3.0-or-later

export interface Action {
  tool: string;          // ileri eylem (iskender-ops aracı)
  what: string;
  inverse: string;       // telafi eylemi (X')
  inverseReady: boolean; // telafi aracı bugün mevcut mu?
  before?: string;       // telafiyi mümkün kılmak için ileri eylemden ÖNCE yapılması gereken hazırlık
}

export const PROFILE = {
  name: "runix-ops",
  version: "0.1.0",

  // Yüz çevirmesi X = eylem, X' = telafisi. X2 bu profilde yasaktır.
  moves: {
    F: {
      tool: "content_write", what: "içerik kaydını yaz",
      inverse: "content_write(önceki hâl)", inverseReady: true,
      before: "content_read ile önceki hâli sakla (kayıt yeniyse telafi silmedir; silme aracı yok)",
    },
    R: {
      tool: "git_commit", what: "kontrol noktası (commit)",
      inverse: "git_rollback(mode=revert, to=<o commit>)", inverseReady: true,
    },
    U: {
      tool: "deploy", what: "canlıya al",
      inverse: "restore_point_restore(<deploy öncesi nokta>)", inverseReady: true,
      before: "restore_point_create ile yedek al (deploy aracı kendi yedeğini deploy'dan SONRA alır; o yedek U' için kullanılamaz)",
    },
    D: {
      tool: "restore_point_create", what: "sunucu yedeği al",
      inverse: "restore_point_delete", inverseReady: false,
    },
    L: {
      tool: "journal_append", what: "seyir defterine yaz",
      inverse: "journal_remove_last", inverseReady: false,
    },
  } as Record<string, Action>,

  // Gözlemler: plan başlamadan önce ölçülür ve MERKEZ hücrelere yazılır.
  // Merkezler hiçbir hamleyle yer değiştirmez → koşul, ters planda da aynı kalır.
  observations: {
    saglik: { cell: 4,  tool: "server_health", what: "sunucu sağlıklı" },        // U merkezi
    temiz:  { cell: 13, tool: "git_status",    what: "çalışma ağacı temiz" },    // R merkezi
    onay:   { cell: 22, tool: "(insan)",       what: "insan onayı verildi" },       // F merkezi
  } as Record<string, { cell: number; tool: string; what: string }>,

  // Mühürler: tersi OLMAYAN eylemler. Yalnızca planın sonunda yer alabilir,
  // ters plan mühürden geriye gidemez, insan onayı (gözlem 'onay') şarttır.
  seals: {
    yayinla: { tool: "git_push", what: "uzak repoya gönder (herkese açık, geri alınamaz)" },
  } as Record<string, { tool: string; what: string }>,

  // Durumu değiştirmeyen eylemler hamle değildir (sorgu ya da geçici etki).
  nonMoves: ["git_status", "git_log", "git_diff", "server_health", "pm2_status", "logs_tail",
             "content_list", "content_read", "restore_point_list", "pm2_restart"],
};
