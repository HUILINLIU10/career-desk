(() => {
  const dialog = document.getElementById('migrationDialog');
  const download = document.getElementById('migrationDownload');
  const summary = document.getElementById('migrationCount');
  const notes = document.getElementById('migrationNotes');
  let rows = [];

  function preview() {
    const jobs = new Map(seedJobs.map(job => [job.id, job]));
    for (const job of state.jobs) jobs.set(job.id, job);
    const ids = new Set([...state.jobs.map(job => job.id), ...Object.keys(state.entries)]);
    const removed = new Set(state.removed);
    rows = [];
    let missing = 0;
    for (const id of ids) {
      if (removed.has(id)) continue;
      const job = jobs.get(id);
      if (!job) { missing++; continue; }
      const entry = state.entries[id] || {};
      const history = entry.history || [];
      const label = stage => Object.hasOwn(stages, stage) ? stages[stage] : stage;
      const sent = history.find(item => item.stage === 'sent');
      rows.push({
        id, company:job.company, title:job.title, stage:label(entry.stage || 'todo'),
        date:sent ? sent.at.slice(0,10) : '', followUp:entry.followUp || '',
        history:history.map(item => label(item.stage) + ' ' + item.at.slice(0,10)).join('\n'),
        notes:notes.checked ? entry.notes || '' : ''
      });
    }
    download.disabled = !rows.length || missing > 0;
    summary.textContent = missing ? '有 '+missing+' 个岗位 ID 无法匹配，请保留原数据并核对。' :
      rows.length ? '本机可导出 '+rows.length+' 条。请先核对数量，再保存文件。' :
      '当前个人资料未找到投递记录。请切回原来投递时使用的 Edge 个人资料。';
  }
  document.getElementById('migrationOpen').onclick = () => {
    notes.checked = false;
    preview();
    dialog.showModal();
  };
  notes.onchange = preview;
  download.onclick = () => {
    preview();
    if (download.disabled) return;
    saveFile(new Blob([JSON.stringify({format:'career-cloud-v1',rows})],{type:'application/json'}),'投递迁移-'+rows.length+'条.json');
  };
  dialog.addEventListener('close', () => { rows = []; notes.checked = false; });
})();
