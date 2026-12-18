<#
.SYNOPSIS
PowerShell runner for standalone skill repository fnb-bar-cashier-anti-fraud.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/fnb-bar-cashier-anti-fraud'
)

$ErrorActionPreference = 'Stop'
$SkillId = '307'
$SkillSlug = 'fnb-bar-cashier-anti-fraud'
$RepoUrl = 'https://github.com/vbc-official/fnb-bar-cashier-anti-fraud.git'

$RequiredInputs = @(
    @{ Field = 'Phần mềm POS & phân quyền'; Detail = 'Tính năng phân quyền nhân viên, nhật ký hủy món/hủy bill (Void/Cancel Log) và kết nối máy in bếp/bar.' },
    @{ Field = 'Danh mục hàng dễ thất thoát'; Detail = 'Các mặt hàng đếm theo đơn vị (bia chai/lon, nước đóng chai) hoặc định lượng đắt tiền (rượu mạnh, cà phê hạt, topping).' },
    @{ Field = 'Hệ thống camera giám sát'; Detail = 'Vị trí góc quay camera tại quầy thu ngân, két tiền, quầy pha chế và cửa kho.' },
    @{ Field = 'Định mức quỹ tiền lẻ đầu ca'; Detail = 'Số tiền mặt cố định (Float Cash) giao cho thu ngân đầu mỗi ca làm việc.' }
)
$Checklist = @(
    'Ma trận phân quyền phần mềm POS cho 4 cấp (Phục vụ, Thu ngân, Quản lý ca, Chủ quán).',
    'Biên bản kiểm quỹ và bàn giao ca thu ngân (Cashier Shift Handover Form).',
    'Quy định kiểm soát quầy Bar và quy trình ra món bắt buộc qua phiếu in POS.',
    'Checklist đọc báo cáo bất thường POS hằng ngày dành cho chủ quán (5 phút mỗi tối).'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Thiết lập quy trình quầy thu ngân, pha chế và chống gian lận thất thoát'
            Category = 'F&B, Nhà hàng, Khách sạn & Du lịch'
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
