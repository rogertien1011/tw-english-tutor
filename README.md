# 台灣英文家教全能教室（Supabase + Vercel 部署版）

與您的 **SHAKE YOGA** 網站採用相同架構（純單頁 `index.html` + Supabase 後端 + GitHub / Vercel 託管）。

## 部署步驟

1. **建立 Supabase 專案**
   - 在 Supabase SQL Editor 執行 `supabase/schema.sql`。
   - 部署兩個 Edge Functions：
     - `supabase functions deploy line-auth`（設定 Secrets：`LINE_CHANNEL_ID`、`LINE_CHANNEL_SECRET`、`SUPABASE_SERVICE_ROLE_KEY`）
     - `supabase functions deploy send-quiz-email`（設定 Secrets：`GAS_MAIL_WEBHOOK_URL` 或 `RESEND_API_KEY`）
2. **設定前端連線**
   - 打開 `index.html`，在頂部 `<script>` 的 `SUPABASE_CONFIG` 填入您的 `url`、`anonKey` 與 `lineChannelId`。
   - 未填入時，網站會自動以本機瀏覽器模式運作，方便離線或預覽測試。
3. **推送至 GitHub 並連結 Vercel**
   - 將此資料夾推上 GitHub repo，於 Vercel 匯入即可自動上線（純靜態 `index.html` 無需 build 指令）。
