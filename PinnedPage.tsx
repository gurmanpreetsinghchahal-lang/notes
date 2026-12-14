import { useState } from 'react';
import { NoteEditor } from '../components/NoteEditor';
import { NotesList } from '../components/NotesList';

export function PinnedPage() {
  const [mobileShowEditor, setMobileShowEditor] = useState(false);

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden">
      <div
        className={`h-full w-full lg:block lg:w-auto ${
          mobileShowEditor ? 'hidden' : 'block'
        }`}
      >
        <NotesList
          heading="Pinned Notes"
          forcedFilter="pinned"
          onSelectNoteCallback={() => setMobileShowEditor(true)}
        />
      </div>

      <div
        className={`h-full min-w-0 flex-1 lg:block ${
          mobileShowEditor ? 'block' : 'hidden'
        }`}
      >
        <NoteEditor onBackToList={() => setMobileShowEditor(false)} />
      </div>
    </div>
  );
}
