const STORAGE_KEY = 'hardware-checklists-v1';

class ChecklistStore {
	checked = $state<Record<string, boolean>>({});
	private initialized = false;

	init() {
		if (this.initialized || typeof window === 'undefined') return;
		this.initialized = true;
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) {
				const parsed = JSON.parse(raw);
				if (parsed && typeof parsed === 'object') {
					this.checked = parsed;
				}
			}
		} catch {
			this.checked = {};
		}
	}

	isChecked(id: string): boolean {
		return Boolean(this.checked[id]);
	}

	toggle(id: string) {
		this.checked[id] = !this.checked[id];
		if (!this.checked[id]) {
			delete this.checked[id];
		}
		this.persist();
	}

	countChecked(ids: string[]): number {
		let count = 0;
		for (const id of ids) {
			if (this.checked[id]) count++;
		}
		return count;
	}

	resetKeys(ids: string[]) {
		for (const id of ids) {
			delete this.checked[id];
		}
		this.persist();
	}

	private persist() {
		if (typeof window === 'undefined') return;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.checked));
		} catch {}
	}
}

export const checklist = new ChecklistStore();
