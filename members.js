const memberDirectory = document.querySelector('#member-directory');
const memberSearch = document.querySelector('#member-search');
const memberFilters = [...document.querySelectorAll('[data-member-filter]')];
const memberList = document.querySelector('#member-list');
const memberCount = document.querySelector('#member-count');
const emptyMembers = document.querySelector('#member-empty');

const directoryData = window.CLUB_CONTENT || {};
const directoryNames = {
  Ray: 'Ray Shao / Yingzhan',
  Rishabh: 'Rish',
  Bryan: 'Wong Wen Ping Bryan',
  Srishti: 'Singhal Srishti',
};

// Use the club's roster spelling where a past committee member is also on the directory.
const membersByName = new Map(
  (directoryData.members || []).map(person => [person.name, person])
);
for (const archivedMember of directoryData.committee?.members || []) {
  const { name, role } = archivedMember;
  const displayName = directoryNames[name] || name;
  const member = membersByName.get(displayName);
  const displayRole = member?.role || role;
  const group = /\bdirector\b/i.test(displayRole) ? 'directors' : 'leadership';
  membersByName.set(displayName, {
    name: displayName,
    role: displayRole,
    group,
    image: member?.image || archivedMember.image,
    position: member?.image ? member.position : archivedMember.position,
  });
}

let activeMemberFilter = 'all';

function createMemberFrame({ name, role, image, position }) {
  if (!image) {
    const frame = document.createElement('div');
    frame.className = 'member-frame';
    frame.setAttribute('aria-hidden', 'true');
    return frame;
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'member-frame member-photo-button';
  button.dataset.photo = image;
  button.dataset.caption = [name, role].filter(Boolean).join(' · ');
  button.setAttribute('aria-label', 'View photograph of ' + name);
  button.setAttribute('aria-haspopup', 'dialog');
  const photo = document.createElement('img');
  photo.src = image;
  photo.alt = name;
  photo.loading = 'lazy';
  photo.width = 640;
  photo.height = 800;
  if (position) photo.style.objectPosition = position;
  button.append(photo);
  return button;
}

function renderMemberDirectory() {
  const query = memberSearch.value.trim().toLowerCase();
  const matches = [...membersByName.values()].filter(({ name, role, group }) => {
    const inGroup = activeMemberFilter === 'all' || group === activeMemberFilter;
    return inGroup && [name, role].filter(Boolean).join(' ').toLowerCase().includes(query);
  });

  for (const button of memberFilters) {
    button.setAttribute('aria-pressed', String(button.dataset.memberFilter === activeMemberFilter));
  }
  memberCount.textContent = matches.length + (matches.length === 1 ? ' member' : ' members');
  memberList.hidden = matches.length === 0;
  emptyMembers.hidden = matches.length !== 0;

  memberList.replaceChildren(...matches.map(person => {
    const { name, role } = person;
    const entry = document.createElement('li');
    const caption = document.createElement('div');
    caption.className = 'member-caption';
    const memberName = document.createElement('span');
    memberName.className = 'member-name';
    memberName.textContent = name;
    caption.append(memberName);
    if (role) {
      const roleLabel = document.createElement('span');
      roleLabel.className = 'member-role';
      roleLabel.textContent = role;
      caption.append(roleLabel);
    }
    entry.append(createMemberFrame(person), caption);
    return entry;
  }));
}

if (membersByName.size) {
  for (const button of memberFilters) {
    button.addEventListener('click', () => {
      activeMemberFilter = button.dataset.memberFilter;
      renderMemberDirectory();
    });
  }
  memberSearch.addEventListener('input', renderMemberDirectory);
  document.querySelector('#member-clear').addEventListener('click', () => {
    memberSearch.value = '';
    activeMemberFilter = 'all';
    renderMemberDirectory();
    memberSearch.focus();
  });
  memberDirectory.classList.add('is-interactive');
  renderMemberDirectory();
}
