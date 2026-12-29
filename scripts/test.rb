# frozen_string_literal: true

require "fileutils"
require "json"

Dir.chdir(File.expand_path("..", __dir__))
FileUtils.mkdir_p("reports")
report = "reports/unit.json"
FileUtils.rm_f(report)
unit = system("yarn", "test", "--reporter=json", "--outputFile=#{report}")
abort "Unit test report missing" unless File.file?(report)
data = JSON.parse(File.read(report))
browser = system("yarn", "test:browser")
summary = { passed: data.fetch("numPassedTests"), total: data.fetch("numTotalTests"), browser: browser }
File.write("reports/tests.json", JSON.pretty_generate(summary) + "\n")
lines = ["# 方码测试结果", "", "单元测试通过 #{summary[:passed]} / #{summary[:total]}",
         "浏览器验收#{browser ? '通过' : '失败'}", ""]
data.fetch("testResults").each do |suite|
  suite.fetch("assertionResults").each do |test|
    lines << "- [#{test.fetch('status') == 'passed' ? 'x' : ' '}] `#{test.fetch('fullName').gsub(/\s+/, ' ')}`"
  end
end
File.write("reports/tests.md", lines.join("\n") + "\n")
puts summary.to_json
exit(unit && browser ? 0 : 1)
