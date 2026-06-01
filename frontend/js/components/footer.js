// Footer Component
class Footer extends HTMLElement {
    constructor() {
        super();
        this.innerHTML = `
            <link rel="stylesheet" href="../css/footer.css">
            <footer class="site-footer">
                <div class="animated-flags"></div>
                <div class="container">
                    <div class="flags-container">
                        <div class="flag-container">
                            <img src="https://flagcdn.com/w160/tr.png" alt="Turkish Flag" class="flag-image">
                        </div>
                        <div class="flag-container">
                            <img src="https://flagcdn.com/w160/pl.png" alt="Polish Flag" class="flag-image">
                        </div>
                    </div>
                    <p class="copyright">&copy; 2024 International Student Network Poland. All rights reserved.</p>
                    <p class="tagline">Building bridges between cultures</p>
                </div>
            </footer>
        `;
    }
}

customElements.define('site-footer', Footer);
