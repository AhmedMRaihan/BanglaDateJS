import { expect } from 'chai';
import { buetDateConverter } from '../src/buetDateTime.js';

const localToUTC = (date) => {
    // By setting TZ=UTC in config, we don't need this function anymore. https://stackoverflow.com/a/46980825
    // Alternative would be: https://stackoverflow.com/a/16048201 
    return date;
}

describe('System date conversion', () => {
    it('Current year value will match', () => {
        let currentTime = new buetDateConverter();
        expect(currentTime.convert("Y")).to.equal('১৪৩৩');
    });

    it('Initial epoch value will match', () => {
        // 1970-01-01T00:00:01.001+0000
        let epochTime = new buetDateConverter(localToUTC(new Date(0)));
        expect(epochTime.convert("Y-m-dTH:i:s (A)")).to.equal('১৩৭৬-৯-১৭T০০:০:০ (রাত)');
    });
});

describe("Commonly used formats", () => {
    // 2004-12-11T19:47:10.928+0600
    let date = localToUTC(new Date(1102794430928));
    let convertedDate = new buetDateConverter(date);

    it("ISO-8601 format conversion will match", () => {
        expect(convertedDate.convert("Y-m-dTH:i:s")).to.equal('১৪১১-৮-২৭T১৯:৪৭:১০');
    });

    it("Time format from daily life will match", () => {
        expect(convertedDate.convert("d F, A hটা i মিনিট s সেকেন্ড, Y"))
            .to.equal('২৭ অগ্রহায়ণ, সন্ধ্যা ৭টা ৪৭ মিনিট ১০ সেকেন্ড, ১৪১১');
    });
});

describe("Rarely used formats", () => {

    // Wed, 06 Jan 2016 09:03:04 GMT
    var singleDigitDate = localToUTC(new Date(1452070984123));
    var convertedSingleDigitDate = new buetDateConverter(singleDigitDate);

    it("Single digit hour representation is ok", () => {
        expect(convertedSingleDigitDate.convert("H")).to.equal("০৯");
    });
    it("Month conversion is ok", () => {
        expect(convertedSingleDigitDate.convert("F")).to.equal('পৌষ');
    });
});

describe("Leap year", () => {

    it("User provided date is properly converted", () => {
        // Wednesday, February 29, 2012 10:24:44.029 AM
        let leapYear = localToUTC(new Date(1330511084029));
        let convertedLeapYear = new buetDateConverter(leapYear);

        expect(convertedLeapYear.convert("l, j F Y, A g:i")).to.equal('বুধবার, ১৭ ফাল্গুন ১৪১৮, সকাল ১০:২৪');
    });

    it("Bengali calendar date after leap year day", () => {
        // 2016-03-14T01:02:03.459+0600
        let bnLeapYear = localToUTC(new Date(1457917323459));
        let bnConvertedLeapYear = new buetDateConverter(bnLeapYear);
        expect(bnConvertedLeapYear.convert("j F")).to.equal('৩১ ফাল্গুন');
    });

    it("Falgun has 30 days in a common year before 1426", () => {
        expect(new buetDateConverter(new Date(2017, 2, 14, 12)).convert('j F Y')).to.equal('৩০ ফাল্গুন ১৪২৩');
        expect(new buetDateConverter(new Date(2017, 2, 15, 12)).convert('j F Y')).to.equal('১ চৈত্র ১৪২৩');
        expect(new buetDateConverter(new Date(2017, 2, 26, 12)).convert('j F Y')).to.equal('১২ চৈত্র ১৪২৩');
    });

    it("should have independent calendar configuration per instance", function () {
        const modernDate = new buetDateConverter(new Date(2021, 1, 21));

        const originalBD = [...modernDate.monthLengths.multiplierBD];
        const originalEN = [...modernDate.monthLengths.multiplierEN];

        // Change the multiplier values for this instance
        new buetDateConverter(new Date(1952, 1, 21));

        expect(modernDate.monthLengths.multiplierBD).to.deep.equal(originalBD);
        expect(modernDate.monthLengths.multiplierEN).to.deep.equal(originalEN);
    });

});

describe("Example dates for changed convention of 2019", () => {
    
    it('Datetime after setting Ashwin to 31days', () => {
        // Fri, 08 Nov 2019 18:41:30 +0000
        let epochTime = new buetDateConverter(localToUTC(new Date(1573238490000)));
        expect(epochTime.convert("d F Y")).to.equal('২৩ কার্তিক ১৪২৬');
    });

    /*
    it('International Mother Language day - 1952', () => {
        // 1952-02-21T00:00:01.001+0000 --> this is before epoch, so regular date object is provided
        let epochTime = new buetDateConverter(localToUTC(new Date('1952-02-21T00:00:01')));
        expect(epochTime.convert("Y-m-d")).to.be('১৩৫৮-১১-৮');
    });
    */

    it('International Mother Language day - 2020', () => {
        // Friday, February 21, 2020 12:00:01 AM GMT+06:00
        let epochTime = new buetDateConverter(localToUTC(new Date(1582243201000)));
        expect(epochTime.convert("Y-m-d")).to.equal('১৪২৬-১১-৮');
    });
});

describe("Year 1425 follows the old convention", () => {
    const convert = (y, m, d) => new buetDateConverter(new Date(y, m, d, 12)).convert('j F Y');

    it('matches the dates published at the time', () => {
        expect(convert(2018, 11, 16)).to.equal('২ পৌষ ১৪২৫');
        expect(convert(2019, 1, 13)).to.equal('১ ফাল্গুন ১৪২৫');
        expect(convert(2019, 1, 21)).to.equal('৯ ফাল্গুন ১৪২৫');
    });

    it('gives Ashwin of 1426 its 31st day', () => {
        expect(convert(2019, 8, 16)).to.equal('১ আশ্বিন ১৪২৬');
        expect(convert(2019, 9, 16)).to.equal('৩১ আশ্বিন ১৪২৬');
        expect(convert(2019, 9, 17)).to.equal('১ কার্তিক ১৪২৬');
    });

    it('ends on 30 Chaitra and hands over to 1426', () => {
        expect(convert(2019, 2, 15)).to.equal('১ চৈত্র ১৪২৫');
        expect(convert(2019, 3, 13)).to.equal('৩০ চৈত্র ১৪২৫');
        expect(convert(2019, 3, 14)).to.equal('১ বৈশাখ ১৪২৬');
    });
});
