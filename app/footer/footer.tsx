
export default function Footer(){
    return (
        <footer className="bg-gray-800 text-white p-3 font-medium font-sans py-4">
            <div className="container mx-auto text-center">
                <p>Copyright © {new Date().getFullYear()} RegisterGo. All rights reserved.</p>
            </div>
        </footer>
    );
}