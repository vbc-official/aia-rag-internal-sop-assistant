<#
.SYNOPSIS
PowerShell runner for standalone skill repository aia-rag-internal-sop-assistant.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/aia-rag-internal-sop-assistant'
)

$ErrorActionPreference = 'Stop'
$SkillId = '453'
$SkillSlug = 'aia-rag-internal-sop-assistant'
$RepoUrl = 'https://github.com/vbc-official/aia-rag-internal-sop-assistant.git'

$RequiredInputs = @(
    @{ Field = 'Kho tài liệu nguồn & Ma trận phân quyền'; Detail = 'Danh sách thư mục Drive/Notion/Confluence, định dạng file (PDF, DOCX, MD) và quyền xem theo từng nhóm nhân sự.' },
    @{ Field = 'Quy ước phiên bản & Hiệu lực tài liệu'; Detail = 'Cách nhận biết tài liệu còn hiệu lực hay đã lỗi thời (metadata status, ngày ban hành, version).' },
    @{ Field = 'Kênh giao diện người dùng (UI)'; Detail = 'Slack Bot, Microsoft Teams, Telegram nội bộ hoặc Web Chat nội bộ công ty.' },
    @{ Field = 'Bộ câu hỏi kiểm chuẩn (Golden Q&A Set)'; Detail = '30-50 câu hỏi thực tế kèm đáp án đúng và tài liệu nguồn để đo lường độ chính xác trước khi mở rộng.' }
)
$Checklist = @(
    'Kiến trúc pipeline Ingestion (Parser -> Section Chunker -> Metadata Tagging -> Vector DB).',
    'Cấu hình Hybrid Search + Reranker và bộ lọc phân quyền RBAC.',
    'System Prompt chuẩn chống bịa đặt kèm định dạng trích dẫn nguồn bắt buộc.',
    'Báo cáo kết quả đánh giá trên bộ 30+ câu hỏi Golden Q&A (độ chính xác trích dẫn và tỷ lệ từ chối đúng).'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Xây dựng Trợ lý AI nội bộ (RAG) tra cứu quy trình SOP và chính sách công ty'
            Category = 'AI Agent, Tự động hóa & BI Dữ liệu'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
