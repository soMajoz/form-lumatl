(() => {
  function normalize(value, icons, makeId) {
    if (!Array.isArray(value)) return null;
    const listIds=new Set();
    return value.flatMap(item => {
      if (!item || typeof item.name!=='string' || !item.name.trim() || !Array.isArray(item.tasks)) return [];
      let id=typeof item.id==='string'&&item.id?item.id:makeId();
      while(listIds.has(id)) id=makeId();
      listIds.add(id);const taskIds=new Set();
      const tasks=item.tasks.flatMap(task=>{
        if(!task||typeof task.text!=='string'||!task.text.trim()||typeof task.done!=='boolean')return [];
        let taskId=typeof task.id==='string'&&task.id?task.id:makeId();
        while(taskIds.has(taskId))taskId=makeId();taskIds.add(taskId);
        return [{id:taskId,text:task.text.trim().slice(0,500),done:task.done}];
      });
      return [{id,name:item.name.trim().slice(0,80),icon:icons.includes(item.icon)?item.icon:'list',tasks}];
    });
  }
  window.FormDataStore={normalize};
})();
