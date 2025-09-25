import ClientLayout from './clientLayout';
import './globals.css';
import { config } from '@fortawesome/fontawesome-svg-core'
import '@fortawesome/fontawesome-svg-core/styles.css'
config.autoAddCss = false

export const metadata = {
    title: 'TechSavvy Blog',
    description: 'TechSavvy Blog',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <ClientLayout>
                <div className="min-h-screen bg-white font-sans">{children}</div>
            </ClientLayout>
        </html>
    );
}


