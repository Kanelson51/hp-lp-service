# HP・LP制作サービス 自社LP

ココナラ・ランサーズで展開しているHP・LP制作サービス（18,000円〜）の自社LPです。

## 構成
- `index.html` — 単一HTML完結のLP（CSS/JSインライン）
- `assets/images/portfolio/` — 9業種ポートフォリオ画像
- `vercel.json` — Vercelデプロイ設定

## ローカル確認
```bash
python -m http.server 8000
# http://localhost:8000
```

## デプロイ
```bash
vercel        # プレビューデプロイ
vercel --prod # 本番デプロイ
```

## 技術
- 静的HTML + CSS + 最小JS（フレームワーク不使用）
- Vercel ホスティング
- Google Fonts (Noto Sans JP)
- レスポンシブ対応・PageSpeed 90点以上を目指す
