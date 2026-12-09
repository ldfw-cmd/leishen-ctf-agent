Windows deploy notes
====================

This folder only contains launch scripts. It does not include PostgreSQL
or the compiled artex-embed.exe. Build them first (see repository README),
then place these scripts next to artex-embed.exe and pg\.

Start:
  .\start-leishen.ps1 -Open

Reset password:
  .\reset-login.ps1

API key:
  Create secrets.local.json in the same folder:
  { "openai_api_key": "sk-..." }

Never commit secrets.local.json.
