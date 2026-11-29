(() => {
    const readJson = (key) => {
        try { return JSON.parse(localStorage.getItem(key) || 'null'); }
        catch { return null; }
    };

    const user = readJson('shopeaseUser');

    document.querySelectorAll('[data-account-menu]').forEach((menu) => {
        menu.replaceChildren();
        menu.classList.add('d-flex', 'align-items-center', 'gap-2');

        if (user) {
            const greeting = document.createElement('span');
            greeting.className = 'text-white small d-none d-md-inline';
            greeting.textContent = `Hi, ${user.firstName || 'there'}`;

            const accountLink = document.createElement('a');
            accountLink.href = 'checkout.html';
            accountLink.className = 'btn btn-outline-light btn-sm';
            accountLink.textContent = 'Account';

            const logout = document.createElement('button');
            logout.type = 'button';
            logout.className = 'btn btn-outline-light btn-sm';
            logout.textContent = 'Log out';
            logout.addEventListener('click', () => {
                localStorage.removeItem('shopeaseAccessToken');
                localStorage.removeItem('shopeaseUser');
                window.location.reload();
            });

            menu.append(greeting, accountLink, logout);
        } else {
            const login = document.createElement('a');
            login.href = 'login.html';
            login.className = 'btn btn-outline-light btn-sm';
            login.textContent = 'Login';

            const signup = document.createElement('a');
            signup.href = 'signup.html';
            signup.className = 'btn btn-primary btn-sm';
            signup.textContent = 'Sign Up';
            menu.append(login, signup);
        }
    });

    const checkoutForm = document.querySelector('[data-checkout-form]');
    if (!checkoutForm) return;

    const details = readJson('shopeaseCheckoutDetails') || {};
    const fields = [...checkoutForm.querySelectorAll('[data-profile-field]')];
    const accountDefaults = {
        firstName: user?.firstName,
        lastName: user?.lastName,
        email: user?.email,
        phone: user?.phone,
    };

    fields.forEach((field) => {
        const key = field.dataset.profileField;
        field.value = details[key] || accountDefaults[key] || '';
        field.addEventListener('input', () => {
            const updated = readJson('shopeaseCheckoutDetails') || {};
            updated[key] = field.value;
            localStorage.setItem('shopeaseCheckoutDetails', JSON.stringify(updated));
        });
    });

    const note = document.querySelector('[data-checkout-account-note]');
    if (note && user) {
        note.textContent = `Welcome back, ${user.firstName}. Your account details are ready; you can update them below.`;
        note.classList.remove('d-none');
    }
})();
