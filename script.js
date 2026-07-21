const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const listEl = document.getElementById('task-list');
const clearBtn = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');
const countEl = document.getElementById('count');

let tasks = []; 
let filter = 'all';
form.addEventListener('submit', e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTask(text);
  input.value = '';
  input.focus();
});

clearBtn.addEventListener('click', () => {
  tasks = tasks.filter(t => !t.completed);
  saveAndRender();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    render();
  });
});

function addTask(text){
  const task = { id: Date.now().toString(), text, completed:false };
  tasks.unshift(task);
  saveAndRender();
}

function toggleTask(id){
  const t = tasks.find(x=>x.id===id);
  if (t) t.completed = !t.completed;
  saveAndRender();
}

function deleteTask(id){
  tasks = tasks.filter(x=>x.id!==id);
  saveAndRender();
}

function editTask(id){
  const t = tasks.find(x=>x.id===id);
  if (!t) return;
  const newText = prompt('Edit task', t.text);
  if (newText === null) return;
  t.text = newText.trim() || t.text;
  saveAndRender();
}

function render(){
  listEl.innerHTML = '';
  const visible = tasks.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
  });

  if (visible.length === 0){
    const empty = document.createElement('div');
    empty.className = 'counter';
    empty.textContent = 'No tasks yet';
    listEl.appendChild(empty);
  }

  visible.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = task.completed;
    chk.addEventListener('change', () => toggleTask(task.id));

    const span = document.createElement('div');
    span.className = 'task-text';
    span.textContent = task.text;
    span.title = 'Double click to edit';
    span.addEventListener('dblclick', () => editTask(task.id));

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn';
    editBtn.textContent = '✏️';
    editBtn.title = 'Edit';
    editBtn.addEventListener('click', () => editTask(task.id));

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn';
    delBtn.textContent = '🗑️';
    delBtn.title = 'Delete';
    delBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to delete this task?')) deleteTask(task.id);
    });

    li.appendChild(chk);
    li.appendChild(span);
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    listEl.appendChild(li);
  });

  updateCount();
}

function updateCount(){
  const remaining = tasks.filter(t=>!t.completed).length;
  countEl.textContent = `${remaining} tasks remaining`;
}

function save(){
  localStorage.setItem('todo_tasks_v1', JSON.stringify(tasks));
}
function load(){
  try{
    const raw = localStorage.getItem('todo_tasks_v1');
    tasks = raw ? JSON.parse(raw) : [];
  }catch(e){
    tasks = [];
  }
}
function saveAndRender(){
  save();
  render();
}

load();
render();